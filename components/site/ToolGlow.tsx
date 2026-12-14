'use client';

import GlowHover from '@/components/smoothui/glow-hover-card';
import { TOOLBOX } from './content';

// The four tool groups, lit under the pointer by Smooth UI's glow hover cards.
const WARM = { hue: 24, saturation: 92, lightness: 58 };

export default function ToolGlow() {
  return (
    <GlowHover
      className="tools"
      maskSize={340}
      glowIntensity={0.1}
      items={TOOLBOX.map((group) => ({
        id: group.group,
        theme: WARM,
        element: (
          <div className="tools__group">
            <h3>{group.group}</h3>
            <ul>
              {group.tools.map((t) => (
                <li key={t.name}>
                  <span className="tools__icon">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/icons/${t.icon}.svg`} alt="" width={22} height={22} loading="lazy" />
                  </span>
                  {t.name}
                </li>
              ))}
            </ul>
          </div>
        ),
      }))}
    />
  );
}
