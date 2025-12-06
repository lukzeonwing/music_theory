"use client";

import { memo } from 'react';
import type { PianoNote } from '@/lib/music';
import classNames from 'classnames';

interface PianoProps {
  notes: PianoNote[];
  active: number[];
  onPress?: (note: PianoNote) => void;
  className?: string;
}

const Piano = ({ notes, active, onPress, className }: PianoProps) => {
  let whiteIndex = 0;

  return (
    <div className={classNames('piano-surface relative select-none', className)} style={{ width: 840, minWidth: 840 }}>
      {notes.map((note, idx) => {
        const isBlack = note.note.includes('#');
        if (!isBlack) {
          const left = whiteIndex * 30;
          whiteIndex += 1;
          return (
            <button
              key={note.id}
              type="button"
              aria-label={note.id}
              onClick={() => onPress?.(note)}
              className={classNames(
                'key-white absolute top-0 h-full border border-slate-300 rounded-b bg-white cursor-pointer hover:bg-slate-50 z-10 flex items-end justify-center pb-2 text-xs text-slate-400 font-mono shadow-sm',
                { active: active.includes(idx) }
              )}
              style={{ width: 30, left }}
            >
              {note.note}
            </button>
          );
        }

        const left = (whiteIndex - 1) * 30 + 18;
        return (
          <button
            key={note.id}
            type="button"
            aria-label={note.id}
            onClick={() => onPress?.(note)}
            className={classNames(
              'key-black absolute top-0 h-20 w-5 bg-slate-800 rounded-b cursor-pointer z-20 hover:bg-slate-700 shadow-md',
              { active: active.includes(idx) }
            )}
            style={{ left }}
          />
        );
      })}
    </div>
  );
};

export default memo(Piano);
