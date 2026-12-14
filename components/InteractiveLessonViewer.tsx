import React, { useState, useEffect } from 'react';
import { googleSheetService } from '../services/googleSheetService';
import type { InteractiveLessonData, LessonBlock, LessonEvaluationResult } from '../types';
import { Play, Volume2, Send, CheckCircle2, AlertCircle, Loader2, FileText, HelpCircle, User, ShieldAlert, Sparkles, Award, XCircle, MinusCircle } from 'lucide-react';

export interface LessonQuestionMeta {
  questionId: string;
  label: string;
  context?: string;
}

const SMALL_FREE_TEXT_TAG_GLOBAL = /[\(\[]Entry:\s*Small\s*Free\s*Text[\)\]]/gi;
const SMALL_FREE_TEXT_TAG_CAPTURE = /([\(\[]Entry:\s*Small\s*Free\s*Text[\)\]])/gi;
const SMALL_FREE_TEXT_TAG_EXACT = /^[\(\[]Entry:\s*Small\s*Free\s*Text[\)\]]$/i;

function decodeHtmlEntities(text: string): string {
  return String(text || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&hellip;/gi, '…')
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    });
}

function htmlToPlainLines(html: string): string[] {
  const withBreaks = String(html || '')
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6]|blockquote)>/gi, '\n')
    .replace(/<\/(td|th)>/gi, ' ')
    .replace(/<[^>]+>/g, '');

  return decodeHtmlEntities(withBreaks)
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function htmlToPlainText(html: string): string {
  return htmlToPlainLines(html).join(' ').replace(/\s+/g, ' ').trim();
}

function extractGapSentenceContext(line: string, targetToken: string): string {
  const cleanLine = String(line || '').replace(/\s+/g, ' ').trim();
  if (!cleanLine) return '';

  let snippet = cleanLine;
  if (cleanLine.length > 240) {
    const sentences = cleanLine.split(/(?<=[.!?])\s+/);
    const matchingSentence = sentences.find((s) => s.includes(targetToken));
    if (matchingSentence) {
      snippet = matchingSentence;
    }
    if (snippet.length > 280) {
      const idx = snippet.indexOf(targetToken);
      const start = Math.max(0, idx - 110);
      const end = Math.min(snippet.length, idx + targetToken.length + 110);
      snippet = `${start > 0 ? '…' : ''}${snippet.slice(start, end).trim()}${end < snippet.length ? '…' : ''}`;
    }
  }

  return snippet
    .replace(/__GAP_TOKEN_\d+__/g, '___')
    .replace(/\s+___\s+/g, ' ___ ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildLessonQuestionLookup(blocks: LessonBlock[] = []): Record<string, LessonQuestionMeta> {
  const lookup: Record<string, LessonQuestionMeta> = {};

  const register = (meta: LessonQuestionMeta) => {
    lookup[meta.questionId] = meta;
    const lowerKey = meta.questionId.toLowerCase();
    if (!lookup[lowerKey]) {
      lookup[lowerKey] = meta;
    }
  };

  blocks.forEach((block, index) => {
    if (!block) return;
    const baseQuestionId = block.questionId || `q_${index}`;

    if (block.type === 'freetext') {
      const labelText = String(block.label || '').trim();
      const contentText = htmlToPlainText(block.content || '');
      const label = labelText || contentText || 'Free Text Question';

      let context: string | undefined;
      if (labelText && contentText && contentText !== labelText) {
        context = contentText;
      } else if (!contentText && index > 0 && blocks[index - 1]?.type === 'text') {
        const prevLines = htmlToPlainLines(blocks[index - 1].content || '');
        if (prevLines.length > 0) {
          const lastLine = prevLines[prevLines.length - 1];
          context = lastLine.length > 300 ? `${lastLine.slice(0, 297).trim()}…` : lastLine;
        }
      }

      register({
        questionId: baseQuestionId,
        label,
        ...(context ? { context } : {})
      });
      return;
    }

    if (block.type === 'smallfreetext' || block.type === 'text') {
      const rawContent = block.content || '';
      const cleanedHtml = rawContent.replace(
        /<(strong|b|em|i|span)[^>]*>(\s*[\(\[]Entry:\s*Small\s*Free\s*Text[\)\]]\s*)<\/\1>/gi,
        '$2'
      );

      let tagCount = 0;
      const tokenizedHtml = cleanedHtml.replace(SMALL_FREE_TEXT_TAG_GLOBAL, () => {
        const token = ` __GAP_TOKEN_${tagCount}__ `;
        tagCount++;
        return token;
      });

      if (tagCount > 0) {
        const lines = htmlToPlainLines(tokenizedHtml);
        const joinedFallback = lines.join(' ');
        const baseLabel = String(block.label || '').trim();

        for (let tagIdx = 0; tagIdx < tagCount; tagIdx++) {
          const qId = tagIdx === 0 ? baseQuestionId : `${baseQuestionId}_${tagIdx + 1}`;
          const token = `__GAP_TOKEN_${tagIdx}__`;
          const matchingLine = lines.find((line) => line.includes(token)) || joinedFallback;
          const gapContext = extractGapSentenceContext(matchingLine, token);
          const label = baseLabel
            ? tagCount > 1
              ? `${baseLabel} (Blank ${tagIdx + 1})`
              : baseLabel
            : tagCount > 1
              ? `Fill-in-the-Blank #${tagIdx + 1}`
              : 'Short Free Text Question';

          register({
            questionId: qId,
            label,
            ...(gapContext ? { context: gapContext } : {})
          });
        }
      } else if (block.type === 'smallfreetext') {
        const labelText = String(block.label || '').trim();
        const contentText = htmlToPlainText(rawContent);
        const label = labelText || contentText || 'Short Free Text Question';
        const context = labelText && contentText && contentText !== labelText ? contentText : undefined;

        register({
          questionId: baseQuestionId,
          label,
          ...(context ? { context } : {})
        });
      }
    }
  });

  return lookup;
}

interface InteractiveLessonViewerProps {
  lessonData: InteractiveLessonData;
  currentUser?: { id: string; name: string; role?: string };
  onSubmitted?: (submissionId: string, evaluation?: LessonEvaluationResult) => void;
}

export const InteractiveLessonViewer: React.FC<InteractiveLessonViewerProps> = ({
  lessonData,
  currentUser = { id: 'user_anonymous', name: 'Student' },
  onSubmitted
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<LessonEvaluationResult | null>(null);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);

  const isAutoGraded = Boolean(
    lessonData.autoGraded ||
    (lessonData.answerKey && lessonData.answerKey.trim().length > 0)
  );

  useEffect(() => {
    const verifyAccess = async () => {
      // Admins and coaches bypass shielding for preview and management
      if ((currentUser as any)?.role === 'admin' || (currentUser as any)?.role === 'coach') {
        setIsAuthorized(true);
        setIsCheckingAuth(false);
        return;
      }

      if (!currentUser?.id) {
        setIsAuthorized(false);
        setIsCheckingAuth(false);
        return;
      }

      try {
        const myLessons = await googleSheetService.getMyLessons(currentUser.id);
        const currentLessonId = lessonData.id || `les_${lessonData.title.replace(/\s+/g, '_')}`;

        const hasAccess = Array.isArray(myLessons) && myLessons.some((l: any) => {
          const lId = l.id || l.lessonData?.id;
          const lTitle = l.title || l.lessonData?.title;
          return String(lId) === String(currentLessonId) ||
                 String(lId) === String(lessonData.id) ||
                 (lTitle && lTitle.trim().toLowerCase() === lessonData.title.trim().toLowerCase());
        });

        setIsAuthorized(hasAccess);
      } catch (err) {
        console.error("Failed to verify lesson authorization:", err);
        setIsAuthorized(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    verifyAccess();
  }, [lessonData, currentUser]);

  const handleTextChange = (questionId: string, text: string) => {
    if (submitSuccess) return;
    setAnswers(prev => ({
      ...prev,
      [questionId]: text
    }));
  };

  const handleSubmit = async () => {
    if (submitSuccess || isSubmitting) return;
    // Check if at least one answer is provided
    const hasAnyAnswer = (Object.values(answers) as string[]).some(a => String(a || '').trim().length > 0);
    if (!hasAnyAnswer) {
      setErrorMessage("Please answer at least one free-text question before submitting.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setEvaluationError(null);

    try {
      const lessonId = lessonData.id || `les_${lessonData.title.replace(/\s+/g, '_')}`;
      let evalResult: LessonEvaluationResult | undefined;

      if (isAutoGraded) {
        setIsEvaluating(true);
        try {
          evalResult = await googleSheetService.evaluateLessonAnswers({
            lessonTitle: lessonData.title,
            blocks: lessonData.blocks || [],
            answers,
            answerKey: lessonData.answerKey,
            evaluationGuidelines: lessonData.evaluationGuidelines
          });
          setEvaluation(evalResult);
        } catch (evalErr: any) {
          const msg = String(evalErr?.message || '');
          if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
            throw evalErr;
          }
          console.error("Automated evaluation failed (saving answers anyway):", evalErr);
          setEvaluationError(evalErr?.message || "Automatic grading could not be completed right now.");
        } finally {
          setIsEvaluating(false);
        }
      }

      const result = await googleSheetService.saveAnswers(
        currentUser.id,
        lessonId,
        answers,
        evalResult
      );

      // Validate explicit success boolean from backend response
      if (result && result.success) {
        const subId = result.id || 'ans_' + Date.now();
        setSubmissionId(subId);
        if (result.evaluation) {
          setEvaluation(result.evaluation);
        }
        setSubmitSuccess(true);
        if (onSubmitted) onSubmitted(subId, result.evaluation || evalResult);
      } else {
        const failureMsg = result?.message || "Unknown backend error while saving answers.";
        setErrorMessage(`Submission failed: ${failureMsg}`);
        alert(`Submission failed: ${failureMsg}`);
      }
    } catch (err: any) {
      console.error("Failed to submit free-text answers:", err);
      const failureMsg = err?.message || "Unknown network error.";
      setErrorMessage(`Submission failed: ${failureMsg}`);
      alert(`Submission failed: ${failureMsg}`);
    } finally {
      setIsSubmitting(false);
      setIsEvaluating(false);
    }
  };

  const totalFreeTextCount = React.useMemo(() => {
    let count = 0;
    for (const block of lessonData.blocks || []) {
      if (block.type === 'freetext') {
        count++;
      } else if (block.type === 'smallfreetext' || block.type === 'text') {
        const matches = (block.content || '').match(/[\(\[]Entry:\s*Small\s*Free\s*Text[\)\]]/gi);
        if (matches && matches.length > 0) {
          count += matches.length;
        } else if (block.type === 'smallfreetext') {
          count++;
        }
      }
    }
    return count;
  }, [lessonData.blocks]);

  const questionLookup = React.useMemo(
    () => buildLessonQuestionLookup(lessonData.blocks || []),
    [lessonData.blocks]
  );

  const answeredCount = Object.keys(answers).filter(k => String(answers[k] || '').trim().length > 0).length;

  const getQuestionEvaluation = (qId: string) =>
    evaluation?.perQuestion?.find(
      (item) => item.questionId.toLowerCase() === qId.toLowerCase()
    );

  const renderVerdictBadge = (qEval: NonNullable<ReturnType<typeof getQuestionEvaluation>>) => {
    if (qEval.verdict === 'correct') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" /> Correct • {qEval.score}%
        </span>
      );
    }
    if (qEval.verdict === 'partial') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
          <MinusCircle className="w-3.5 h-3.5" /> Partial • {qEval.score}%
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
        <XCircle className="w-3.5 h-3.5" /> Incorrect • {qEval.score}%
      </span>
    );
  };

  const renderTextWithInlineInputs = (
    content: string,
    baseQuestionId: string,
    _blockIndex: number
  ) => {
    const cleanedContent = content.replace(
      /<(strong|b|em|i|span)[^>]*>(\s*[\(\[]Entry:\s*Small\s*Free\s*Text[\)\]]\s*)<\/\1>/gi,
      '$2'
    );

    const parts = cleanedContent.split(SMALL_FREE_TEXT_TAG_CAPTURE);
    let globalTagIndexInBlock = 0;

    return (
      <div className="text-gray-800 leading-relaxed text-sm sm:text-base font-normal bg-gray-50/50 p-6 rounded-2xl border border-gray-100 prose prose-purple max-w-none [&>p]:mb-2 [&>p]:last:mb-0 [&>ul]:list-disc [&>ul]:ml-6 [&>ol]:list-decimal [&>ol]:ml-6 [&>h1]:text-xl [&>h1]:font-black [&>h2]:text-lg [&>h2]:font-bold font-sans">
        {parts.map((part, partIdx) => {
          if (SMALL_FREE_TEXT_TAG_EXACT.test(part)) {
            const currentTagIdx = globalTagIndexInBlock;
            globalTagIndexInBlock++;
            const qId = currentTagIdx === 0 ? baseQuestionId : `${baseQuestionId}_${currentTagIdx + 1}`;
            const currentVal = answers[qId] || '';
            const hasAnswer = currentVal.trim().length > 0;
            const qEval = submitSuccess ? getQuestionEvaluation(qId) : undefined;

            const reviewInputClasses = submitSuccess
              ? qEval?.verdict === 'correct'
                ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                : qEval?.verdict === 'partial'
                  ? 'border-amber-300 bg-amber-50/70 text-amber-950'
                  : qEval?.verdict === 'incorrect'
                    ? 'border-rose-300 bg-rose-50/70 text-rose-950'
                    : hasAnswer
                      ? 'border-emerald-200 bg-slate-50 text-slate-900'
                      : 'border-dashed border-slate-300 bg-slate-100/80 text-slate-500 placeholder:italic placeholder:text-slate-400'
              : 'border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-tp-purple focus:ring-2 focus:ring-tp-purple/20';

            return (
              <React.Fragment key={partIdx}>
                <span className="inline-flex flex-wrap items-center gap-1.5 mx-1.5 my-1 align-middle not-prose">
                  <span className="relative inline-block">
                    <input
                      type="text"
                      maxLength={65}
                      value={currentVal}
                      readOnly={submitSuccess}
                      disabled={submitSuccess}
                      onChange={(e) => handleTextChange(qId, e.target.value)}
                      placeholder={submitSuccess ? 'No answer submitted' : 'Small free text (max 65 chars)...'}
                      className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all shadow-sm w-48 sm:w-64 ${
                        submitSuccess ? 'cursor-default' : 'pr-12'
                      } ${reviewInputClasses}`}
                    />
                    {!submitSuccess && (
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-mono font-medium text-slate-400 select-none pointer-events-none bg-slate-50/80 px-1.5 py-0.5 rounded border border-slate-200">
                        {currentVal.length}/65
                      </span>
                    )}
                  </span>

                  {!submitSuccess && hasAnswer && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  )}

                  {submitSuccess && qEval && renderVerdictBadge(qEval)}

                  {submitSuccess && !qEval && !hasAnswer && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                      No answer submitted
                    </span>
                  )}
                </span>

                {submitSuccess && qEval && (qEval.feedback || qEval.sampleAnswer) && (
                  <span className="block my-2 p-3 rounded-xl bg-white border border-slate-200 shadow-xs text-xs not-prose space-y-1.5">
                    {qEval.feedback && (
                      <span className="block text-slate-700 leading-relaxed">
                        <strong className="text-slate-900">Feedback: </strong>
                        {qEval.feedback}
                      </span>
                    )}
                    {qEval.sampleAnswer && (
                      <span className="block text-tp-purple bg-purple-50/60 border border-purple-100 rounded-lg px-2.5 py-1.5 leading-relaxed">
                        <strong className="uppercase tracking-wider text-[10px] mr-1.5">Sample Answer:</strong>
                        <span className="font-medium text-slate-800">{qEval.sampleAnswer}</span>
                      </span>
                    )}
                  </span>
                )}
              </React.Fragment>
            );
          }

          return (
            <span
              key={partIdx}
              dangerouslySetInnerHTML={{ __html: part }}
            />
          );
        })}
      </div>
    );
  };

  if (isCheckingAuth) {
    return (
      <div className="p-12 text-center text-slate-500 font-medium flex flex-col items-center justify-center gap-3 bg-white rounded-2xl shadow-sm border border-slate-200 max-w-xl mx-auto my-12">
        <Loader2 className="w-8 h-8 text-tp-purple animate-spin" />
        <p className="text-xs uppercase tracking-wider font-semibold">Verifying lesson authorization...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="locked-screen p-8 bg-rose-50 border border-rose-200 rounded-2xl text-center max-w-lg mx-auto my-12 space-y-4">
        <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-rose-900">Unauthorized Access</h2>
        <p className="text-sm font-medium text-rose-700">You have not been assigned this lesson. Please contact your administrator.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 max-w-4xl mx-auto my-6 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-100 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-tp-purple bg-purple-50 border border-purple-100 px-3 py-1 rounded-full">
              Interactive Lesson
            </span>
            {isAutoGraded && (
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" /> Auto-Graded
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-2">
            {lessonData.title}
          </h1>
          {lessonData.docxFilename && (
            <p className="text-xs font-medium text-slate-400 mt-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Source: {lessonData.docxFilename}
            </p>
          )}
        </div>

        {totalFreeTextCount > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-center flex-shrink-0">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Free-Text Progress
            </span>
            <span className="text-sm font-bold text-tp-purple">
              {answeredCount} / {totalFreeTextCount} Answered
            </span>
          </div>
        )}
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start gap-3 text-xs font-semibold">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>{errorMessage}</div>
        </div>
      )}

      {submitSuccess && (
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-emerald-900">
                  Answers Submitted Successfully
                </h2>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  Review Mode
                </span>
              </div>
            </div>

            {evaluation && (() => {
              const evalTotalQuestions =
                totalFreeTextCount > 0
                  ? Math.max(totalFreeTextCount, evaluation.perQuestion?.length || 0)
                  : evaluation.perQuestion?.length || 0;
              const evalCorrectCount = (evaluation.perQuestion || []).filter(
                (q) => q.verdict === 'correct'
              ).length;
              const displayScore =
                evalTotalQuestions > 0
                  ? Math.round((evalCorrectCount / evalTotalQuestions) * 100)
                  : evaluation.overallScore;

              return (
                <div
                  className={`inline-flex flex-col items-end px-4 py-2 rounded-xl border font-extrabold tabular-nums self-start sm:self-center flex-shrink-0 ${
                    displayScore >= 80
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : displayScore >= 50
                        ? 'bg-amber-50 text-amber-700 border-amber-300'
                        : 'bg-rose-50 text-rose-700 border-rose-300'
                  }`}
                >
                  <div className="inline-flex items-baseline gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">Score:</span>
                    <span className="text-2xl">{displayScore}%</span>
                  </div>
                  {evalTotalQuestions > 0 && (
                    <span className="text-[11px] font-bold opacity-85">
                      ({evalCorrectCount} / {evalTotalQuestions} correct)
                    </span>
                  )}
                </div>
              );
            })()}
          </div>

          {evaluation && (
            <div className="bg-white border border-emerald-200/80 rounded-xl p-4 flex items-start gap-3 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-purple-50 border border-purple-100 text-tp-purple flex items-center justify-center flex-shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-tp-purple">
                  Automated Evaluation Summary
                </p>
                <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                  {evaluation.summary}
                </p>
              </div>
            </div>
          )}

          {evaluationError && !evaluation && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl flex items-start gap-2.5 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                Your answers were saved, but automatic evaluation could not finish: {evaluationError}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-8">
        {/* Blocks Renderer */}
        {lessonData.blocks.map((block, index) => {
          if (block.type === 'smallfreetext' || (block.type === 'text' && /[\(\[]Entry:\s*Small\s*Free\s*Text[\)\]]/i.test(block.content || ''))) {
            return (
              <div key={block.id || index}>
                {renderTextWithInlineInputs(block.content || '', block.questionId || `q_${index}`, index)}
              </div>
            );
          }

          if (block.type === 'text') {
            return (
              <div
                key={block.id || index}
                className="text-gray-800 leading-relaxed text-sm sm:text-base font-normal bg-gray-50/50 p-6 rounded-2xl border border-gray-100 prose prose-purple max-w-none [&>p]:mb-3 [&>p]:last:mb-0 [&>ul]:list-disc [&>ul]:ml-6 [&>ol]:list-decimal [&>ol]:ml-6 [&>h1]:text-xl [&>h1]:font-black [&>h2]:text-lg [&>h2]:font-bold font-sans"
                dangerouslySetInnerHTML={{ __html: block.content || '' }}
              />
            );
          }

          if (block.type === 'audio') {
            return (
              <div key={block.id || index} className="bg-gradient-to-r from-tp-purple/5 to-tp-red/5 p-6 rounded-2xl border-2 border-tp-purple/20 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-tp-purple text-white rounded-xl flex items-center justify-center shadow-md">
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider">
                      Audio Track
                    </h4>
                    <p className="text-[11px] font-bold text-gray-500">
                      {block.audioFilename || `Audio Clip ${index + 1}`}
                    </p>
                  </div>
                </div>

                {block.audioUrl ? (
                  <audio
                    controls
                    src={block.audioUrl}
                    className="w-full mt-2 rounded-xl focus:outline-none"
                  >
                    Your browser does not support the audio element.
                  </audio>
                ) : (
                  <div className="p-3 bg-amber-50 text-amber-800 text-xs rounded-xl font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Audio URL missing or processing.
                  </div>
                )}
              </div>
            );
          }

          if (block.type === 'freetext') {
            const qId = block.questionId || `q_${index}`;
            const currentVal = answers[qId] || '';
            const hasAnswer = currentVal.trim().length > 0;
            const qMeta = questionLookup[qId] || questionLookup[qId.toLowerCase()];
            const qEval = submitSuccess ? getQuestionEvaluation(qId) : undefined;
            const blockPromptText = htmlToPlainText(block.content || '');

            const reviewBorderClass = submitSuccess
              ? qEval?.verdict === 'correct'
                ? 'border-emerald-200'
                : qEval?.verdict === 'partial'
                  ? 'border-amber-200'
                  : qEval?.verdict === 'incorrect'
                    ? 'border-rose-200'
                    : 'border-slate-200'
              : 'border-purple-200/80';

            return (
              <div key={block.id || index} className={`bg-white border ${reviewBorderClass} p-5 sm:p-6 rounded-2xl shadow-sm space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-tp-purple font-bold text-xs uppercase tracking-wider">
                    <HelpCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{block.label || qMeta?.label || 'Free Text Entry Question'}</span>
                  </div>

                  {submitSuccess ? (
                    qEval ? (
                      renderVerdictBadge(qEval)
                    ) : hasAnswer ? (
                      <span className="text-xs font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Submitted
                      </span>
                    ) : (
                      <span className="text-xs font-semibold uppercase tracking-wider bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-0.5 rounded-full">
                        No answer submitted
                      </span>
                    )
                  ) : (
                    hasAnswer && (
                      <span className="text-xs font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Answered
                      </span>
                    )
                  )}
                </div>

                {blockPromptText && blockPromptText !== (block.label || '').trim() && (
                  <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                    {blockPromptText}
                  </p>
                )}

                <textarea
                  rows={4}
                  value={currentVal}
                  readOnly={submitSuccess}
                  disabled={submitSuccess}
                  onChange={(e) => handleTextChange(qId, e.target.value)}
                  placeholder={submitSuccess ? 'No answer submitted' : 'Type your free-text answer here...'}
                  className={`w-full p-3.5 rounded-xl border text-sm font-medium transition-all ${
                    submitSuccess
                      ? hasAnswer
                        ? 'border-slate-200 bg-slate-50 text-slate-900 cursor-default'
                        : 'border-dashed border-slate-300 bg-slate-100/70 text-slate-500 placeholder:italic placeholder:text-slate-400 cursor-default'
                      : 'border-slate-200 text-slate-900 focus:outline-none focus:border-tp-purple focus:ring-2 focus:ring-tp-purple/20 bg-slate-50/50'
                  }`}
                />

                {submitSuccess && qEval && (
                  <div className="pt-3 border-t border-slate-100 text-xs space-y-2">
                    <p className="text-slate-700 leading-relaxed">
                      <span className="font-bold text-slate-900">Feedback: </span>
                      {qEval.feedback}
                    </p>
                    {qEval.sampleAnswer && (
                      <div className="text-tp-purple bg-purple-50/60 border border-purple-100 rounded-lg px-3 py-2 leading-relaxed">
                        <span className="font-bold uppercase tracking-wider text-[10px] block mb-0.5">
                          Sample Answer
                        </span>
                        <span className="font-medium text-slate-800">{qEval.sampleAnswer}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          }

          return null;
        })}

        {/* Submit Action */}
        {totalFreeTextCount > 0 && !submitSuccess && (
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
              <User className="w-4 h-4 text-tp-purple" /> Submitting as: <strong className="text-slate-900">{currentUser.name}</strong>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-3 bg-tp-purple hover:bg-tp-purple-light text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> {isEvaluating ? 'Auto-Grading Your Answers...' : 'Submitting to Google Sheets...'}
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> {isAutoGraded ? 'Submit & Grade Answers' : 'Submit Answers'}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InteractiveLessonViewer;
