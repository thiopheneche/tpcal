/**
 * ResultsPanel - 计算结果汇总面板
 */

import React from 'react';

export default function ResultsPanel({ results, elapsed, progress, isCalculating }) {
  if (!results && !isCalculating) return null;

  return (
    <div className="glass-panel p-4 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
          计算结果 Results
        </h2>
        {elapsed > 0 && !isCalculating && (
          <span className="text-[10px] text-gray-500 font-mono">
            ⏱ {elapsed}ms
          </span>
        )}
      </div>

      {/* 进度条 */}
      {isCalculating && (
        <div className="mb-3">
          <div className="h-1.5 bg-poker-bg rounded-full overflow-hidden">
            <div className="progress-bar h-full rounded-full transition-all duration-300"
                 style={{ width: `${progress}%` }} />
          </div>
          <p className="text-[10px] text-gray-500 mt-1 text-center font-mono">
            蒙特卡罗模拟中... {progress}%
          </p>
        </div>
      )}

      {/* 结果汇总表 */}
      {results && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-gray-500 border-b border-poker-border">
                <th className="py-2 text-left font-medium">玩家</th>
                <th className="py-2 text-right font-medium">胜率 Win</th>
                <th className="py-2 text-right font-medium">平局 Tie</th>
                <th className="py-2 text-right font-medium">权益 Equity</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => {
                const isLeader = r.equity === Math.max(...results.map(x => x.equity));
                return (
                  <tr key={i} className={`border-b border-poker-border/30 ${isLeader ? 'text-poker-accent' : 'text-gray-300'}`}>
                    <td className="py-2 font-medium">
                      <span className={`inline-block w-2 h-2 rounded-full mr-2 ${isLeader ? 'bg-poker-accent' : 'bg-gray-600'}`} />
                      Player {i + 1}
                    </td>
                    <td className="py-2 text-right font-mono">{r.win}%</td>
                    <td className="py-2 text-right font-mono">{r.tie}%</td>
                    <td className="py-2 text-right font-mono font-semibold">{r.equity}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
