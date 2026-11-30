import React from 'react';
import { ArrowUpRight, Lightbulb, Sparkles } from 'lucide-react';
import { BusinessRecommendation, DataInsight } from '../types/cafe';

interface InsightEngineProps {
  insights: DataInsight[];
  recommendations: BusinessRecommendation[];
}

export const InsightEngine: React.FC<InsightEngineProps> = ({ insights, recommendations }) => {
  return (
    <div className="space-y-12">
      {/* Section 13: WHAT THE DATA IS TELLING US */}
      <section aria-labelledby="insights-heading">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#9A5018]">
              Calculated Dataset Interpretation
            </p>
            <h2 id="insights-heading" className="text-2xl md:text-3xl font-semibold text-[#1A1512] mt-1">
              What the Data Is Telling Us
            </h2>
          </div>
          <p className="text-sm text-[#5E544C] max-w-md">
            Every statement below is computed dynamically from the filtered sales records—not static copy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {insights.map((insight, index) => (
            <article
              key={insight.id}
              className="bg-white border border-[#E4DDD2] rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#6B5F55]">
                  <span>0{index + 1}. {insight.metricLabel}</span>
                  <span className="font-mono-tabular text-[#15803D]">Calculated</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-[#1A1512] leading-snug">
                  {insight.headline}
                </h3>
                <p className="mt-2.5 text-sm text-[#5E544C] leading-relaxed">
                  {insight.evidence}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 14: FROM DATA TO DECISION */}
      <section aria-labelledby="decisions-heading">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#15803D]">
              Strategic Cafe Operations
            </p>
            <h2 id="decisions-heading" className="text-2xl md:text-3xl font-semibold text-[#1A1512] mt-1">
              From Data to Decision
            </h2>
          </div>
          <p className="text-sm text-[#5E544C] max-w-md">
            Each operational recommendation pairs its calculated trigger from the ledger with a concrete owner action.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {recommendations.map((rec) => (
            <article
              key={rec.id}
              className="bg-white border border-[#E4DDD2] rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs text-[#6B5F55]">
                  <span className="flex items-center gap-1.5 font-medium text-[#9A5018]">
                    <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                    Operational Action
                  </span>
                  <span className="font-mono-tabular">
                    Priority: {rec.priority}
                  </span>
                </div>

                <h3 className="mt-2.5 text-lg font-semibold text-[#1A1512]">
                  {rec.title}
                </h3>

                <div className="mt-3 pt-3 border-t border-[#EFEAE0] space-y-2.5 text-sm">
                  <p className="text-[#5E544C]">
                    <span className="font-medium text-[#1A1512]">Data Signal: </span>
                    {rec.calculatedTrigger}
                  </p>
                  <p className="text-[#3C332D]">
                    <span className="font-medium text-[#1A1512]">Owner Decision: </span>
                    {rec.recommendedAction}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EFEAE0] flex items-center justify-between text-xs text-[#15803D] font-medium">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Expected Outcome: {rec.expectedImpact}
                </span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
