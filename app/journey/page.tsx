'use client';

import { useState } from 'react';

type DayTask = {
  day: number;
  buildTask: {
    title: string;
    description: string;
    mechanic: string;
  };
  economyTask: {
    title: string;
    description: string;
    goal: string;
  };
};

const JOURNEY_TASKS: DayTask[] = [
  {
    day: 1,
    buildTask: {
      title: 'Energy Shield vs Life',
      description: 'Learn the difference between the two main defense layers in PoE2',
      mechanic: 'Energy Shield (ES) has a 2-second recharge delay after taking damage but offers a higher ceiling. Life is more straightforward with better error tolerance for beginners.',
    },
    economyTask: {
      title: 'Find Your First Portal Scroll',
      description: 'Locate a Portal Scroll in-game',
      goal: 'Portal Scrolls let you return to town instantly. Identification, trading, and gear upgrade items are explained in-game — focus on learning the basics first.',
    },
  },
  {
    day: 2,
    buildTask: {
      title: 'Understanding the Skill Gem System',
      description: 'Learn how active skills and support gems work together',
      mechanic: 'Active skills define your main damage output. Support gems modify skill behavior or damage. Start with the concept of "one main skill + a few supports" before optimizing.',
    },
    economyTask: {
      title: 'Complete Act 1',
      description: 'Progress through Act 1 and defeat the final boss',
      goal: 'Act 1 boss drops can help you transition into Act 2. Focus on learning the campaign flow.',
    },
  },
  {
    day: 3,
    buildTask: {
      title: 'Passive Tree Fundamentals',
      description: 'Learn how to plan your Passive Tree path',
      mechanic: 'The Passive Tree has 1,500+ nodes. Start from your class origin and prioritize core damage or defense nodes. Avoid spreading too thin early on.',
    },
    economyTask: {
      title: 'Check Your Elemental Resistances',
      description: 'Ensure your Fire, Cold, and Lightning resistances keep up with the current act',
      goal: 'Elemental resistances are the most commonly overlooked defense layer for beginners. Chaos resistance matters too, but prioritize the three elements first.',
    },
  },
  {
    day: 4,
    buildTask: {
      title: 'Damage Multipliers: Increased vs More',
      description: 'Learn the difference between "increased" and "more" damage modifiers',
      mechanic: '"Increased" damage stacks additively with other increased modifiers. "More" damage is a multiplicative multiplier — it\'s generally more valuable. Prioritize "more" affixes when gearing.',
    },
    economyTask: {
      title: 'Track Your Bottlenecks',
      description: 'Progress the main story and note whether deaths are caused by low damage or low survivability',
      goal: 'v0.5.0 added Act IV and interlude acts. Leveling routes change with patches — learn to diagnose your weaknesses from death causes rather than following a fixed guide.',
    },
  },
  {
    day: 5,
    buildTask: {
      title: 'Flask System Mastery',
      description: 'Learn how to configure and use your flasks effectively',
      mechanic: 'Flasks charge up from killing enemies. Properly configuring all 5 flask slots significantly boosts both survivability and damage output.',
    },
    economyTask: {
      title: 'Complete 5 Maps',
      description: 'Run 5 maps in the endgame mapping system',
      goal: 'Maps are the primary currency source in PoE2. Understanding the mapping loop is essential for progression.',
    },
  },
  {
    day: 6,
    buildTask: {
      title: 'Ascendancy Classes',
      description: 'Learn how to choose and plan your Ascendancy',
      mechanic: 'Ascendancies split each base class into distinct playstyle directions. Before choosing, check whether it enhances your damage, defense, summons, triggers, or resource mechanics.',
    },
    economyTask: {
      title: 'Choose Your Ascendancy Direction',
      description: 'Review available Ascendancies for your class and pick one that matches your main skill and defense layer',
      goal: "Don't pick an Ascendancy by name alone. Prioritize the one that amplifies your current main skill, resource loop, or core defense layer.",
    },
  },
  {
    day: 7,
    buildTask: {
      title: 'Full Build Planning',
      description: 'Use the PoE2 Calculator to plan your complete build',
      mechanic: 'Apply everything from the past 6 days: plan your Passive Tree, skill gems, and gear targets in the calculator.',
    },
    economyTask: {
      title: 'Defeat a Map Boss',
      description: 'Challenge and defeat a boss in the mapping system',
      goal: 'Map bosses drop high-value items and are the core loop of PoE2 endgame content.',
    },
  },
];

const CLASSES = ['Witch', 'Ranger', 'Warrior', 'Duelist', 'Templar', 'Shadow'];

type JourneyState = {
  started: boolean;
  selectedClass: string;
  email: string;
  currentDay: number;
  completedTasks: Record<string, boolean>;
  badge: boolean;
};

const defaultJourneyState: JourneyState = {
  started: false,
  selectedClass: '',
  email: '',
  currentDay: 1,
  completedTasks: {},
  badge: false,
};

function readSavedJourney(): JourneyState {
  if (typeof window === 'undefined') return defaultJourneyState;

  try {
    const saved = localStorage.getItem('poe2-journey');
    if (!saved) return defaultJourneyState;

    const data = JSON.parse(saved) as Partial<JourneyState>;
    return {
      started: data.started ?? false,
      selectedClass: data.selectedClass ?? '',
      email: data.email ?? '',
      currentDay: data.currentDay ?? 1,
      completedTasks: data.completedTasks ?? {},
      badge: data.badge ?? false,
    };
  } catch {
    return defaultJourneyState;
  }
}

export default function JourneyPage() {
  const [initialJourney] = useState(readSavedJourney);
  const [started, setStarted] = useState(initialJourney.started);
  const [selectedClass, setSelectedClass] = useState(initialJourney.selectedClass);
  const [email, setEmail] = useState(initialJourney.email);
  const [currentDay, setCurrentDay] = useState(initialJourney.currentDay);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>(initialJourney.completedTasks);
  const [badge, setBadge] = useState(initialJourney.badge);

  function saveProgress(updates: Record<string, unknown>) {
    const current = {
      started,
      selectedClass,
      email,
      currentDay,
      completedTasks,
      badge,
      ...updates,
    };
    localStorage.setItem('poe2-journey', JSON.stringify(current));
  }

  function handleStart(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !selectedClass) return;
    setStarted(true);
    saveProgress({ started: true, selectedClass, email });
  }

  function toggleTask(key: string) {
    const updated = { ...completedTasks, [key]: !completedTasks[key] };
    setCompletedTasks(updated);

    // Check if today's tasks are done
    const todayBuild = updated[`day${currentDay}-build`];
    const todayEconomy = updated[`day${currentDay}-economy`];

    if (todayBuild && todayEconomy && currentDay < 7) {
      const nextDay = currentDay + 1;
      setCurrentDay(nextDay);
      saveProgress({ completedTasks: updated, currentDay: nextDay });
    } else if (todayBuild && todayEconomy && currentDay === 7) {
      setBadge(true);
      saveProgress({ completedTasks: updated, badge: true });
    } else {
      saveProgress({ completedTasks: updated });
    }
  }

  function resetJourney() {
    localStorage.removeItem('poe2-journey');
    setStarted(false);
    setSelectedClass('');
    setEmail('');
    setCurrentDay(1);
    setCompletedTasks({});
    setBadge(false);
  }

  if (!started) {
    return (
      <div className="min-h-screen poe-page" style={{ background: '#0a0a12' }}>
        <div style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(80,200,120,0.08) 0%, transparent 70%)',
          borderBottom: '1px solid #2a2a3a',
          padding: '48px 24px',
          textAlign: 'center',
        }}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs mb-4" style={{
            background: 'rgba(80,200,120,0.1)',
            border: '1px solid rgba(80,200,120,0.3)',
            color: '#50c878',
          }}>
            🎓 7-Day Beginner Journey
          </div>
          <h1 className="text-4xl font-bold mb-3" style={{ color: '#e8d5b0' }}>
            7-Day <span style={{ color: '#50c878' }}>PoE2 Journey</span>
          </h1>
          <p style={{ color: '#8a8aaa', fontSize: '16px', maxWidth: '560px', margin: '0 auto 32px' }}>
            One build task and one economy task per day for 7 days.
            By day 7, you&apos;ll have completed a full PoE2 endgame loop.
          </p>

          <form onSubmit={handleStart} style={{
            maxWidth: '400px',
            margin: '0 auto',
            background: '#12121a',
            border: '1px solid #2a2a3a',
            borderRadius: '8px',
            padding: '24px',
          }}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', color: '#8a8aaa', fontSize: '12px', marginBottom: '6px' }}>
                Email (stored locally only)
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                style={{
                  width: '100%',
                  background: '#0a0a12',
                  border: '1px solid #3a3a5a',
                  borderRadius: '4px',
                  color: '#e8d5b0',
                  padding: '10px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', color: '#8a8aaa', fontSize: '12px', marginBottom: '6px' }}>
                Choose Your Class
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {CLASSES.map(cls => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setSelectedClass(cls)}
                    style={{
                      padding: '8px',
                      background: selectedClass === cls ? 'rgba(80,200,120,0.15)' : '#0a0a12',
                      border: `1px solid ${selectedClass === cls ? '#50c878' : '#3a3a5a'}`,
                      borderRadius: '4px',
                      color: selectedClass === cls ? '#50c878' : '#8a8aaa',
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={!email || !selectedClass}
              style={{
                width: '100%',
                padding: '12px',
                background: email && selectedClass ? 'linear-gradient(180deg, #50c878 0%, #3a9a5a 100%)' : '#2a2a3a',
                border: 'none',
                borderRadius: '4px',
                color: email && selectedClass ? '#0a0a0f' : '#6b6b8a',
                fontWeight: '700',
                fontSize: '14px',
                cursor: email && selectedClass ? 'pointer' : 'not-allowed',
              }}
            >
              🚀 Start 7-Day Journey
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (badge) {
    return (
      <div className="min-h-screen poe-page flex items-center justify-center" style={{ background: '#0a0a12' }}>
        <div style={{ textAlign: 'center', padding: '48px' }}>
          <div style={{ fontSize: '80px', marginBottom: '24px' }}>🏆</div>
          <h1 style={{ fontSize: '36px', fontWeight: '700', color: '#c8a96e', marginBottom: '12px' }}>
            7-Day Journey Complete!
          </h1>
          <p style={{ color: '#8a8aaa', fontSize: '16px', marginBottom: '32px' }}>
            You&apos;ve mastered the core mechanics of PoE2. Time to start your endgame journey!
          </p>
          <div style={{
            display: 'inline-block',
            padding: '16px 32px',
            background: 'rgba(200,169,110,0.1)',
            border: '2px solid #c8a96e',
            borderRadius: '8px',
            color: '#c8a96e',
            fontSize: '18px',
            fontWeight: '700',
            marginBottom: '24px',
          }}>
            🎓 PoE2 Graduate Badge · {selectedClass}
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/copilot" style={{
              padding: '12px 24px',
              background: 'linear-gradient(180deg, #c8a96e 0%, #9a7a4a 100%)',
              border: '1px solid #e8c98e',
              borderRadius: '4px',
              color: '#0a0a0f',
              fontWeight: '700',
              textDecoration: 'none',
            }}>
              🤖 Get Endgame Build Recommendations
            </a>
            <button onClick={resetJourney} style={{
              padding: '12px 24px',
              background: '#1a1a2a',
              border: '1px solid #3a3a5a',
              borderRadius: '4px',
              color: '#8a8aaa',
              cursor: 'pointer',
            }}>
              Start Over
            </button>
          </div>
        </div>
      </div>
    );
  }

  const todayTask = JOURNEY_TASKS[currentDay - 1];
  const buildDone = completedTasks[`day${currentDay}-build`];
  const economyDone = completedTasks[`day${currentDay}-economy`];

  return (
    <div className="min-h-screen poe-page" style={{ background: '#0a0a12' }}>
      <div style={{
        background: '#0e0e16',
        borderBottom: '1px solid #2a2a3a',
        padding: '24px',
      }}>
        <div style={{ width: '100%', maxWidth: '960px', margin: '0 auto', padding: '0 32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#e8d5b0' }}>
                7-Day PoE2 Journey
              </h1>
              <div style={{ fontSize: '13px', color: '#8a8aaa' }}>
                {selectedClass} · Day {currentDay} of 7
              </div>
            </div>
            <button onClick={resetJourney} style={{
              fontSize: '12px',
              color: '#6b6b8a',
              background: 'none',
              border: '1px solid #3a3a5a',
              borderRadius: '4px',
              padding: '6px 12px',
              cursor: 'pointer',
            }}>
              Reset
            </button>
          </div>

          {/* Progress bar */}
          <div style={{ display: 'flex', gap: '6px' }}>
            {JOURNEY_TASKS.map(t => (
              <div
                key={t.day}
                style={{
                  flex: 1,
                  height: '6px',
                  borderRadius: '3px',
                  background: t.day < currentDay ? '#50c878' : t.day === currentDay ? '#c8a96e' : '#2a2a3a',
                }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
            {JOURNEY_TASKS.map(t => (
              <div key={t.day} style={{
                fontSize: '10px',
                color: t.day < currentDay ? '#50c878' : t.day === currentDay ? '#c8a96e' : '#3a3a5a',
              }}>
                Day {t.day}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: '960px', margin: '0 auto', padding: '34px 32px 64px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Build Task */}
          <TaskCard
            type="build"
            icon="📚"
            title={todayTask.buildTask.title}
            description={todayTask.buildTask.description}
            detail={todayTask.buildTask.mechanic}
            done={!!buildDone}
            onToggle={() => toggleTask(`day${currentDay}-build`)}
          />

          {/* Economy Task */}
          <TaskCard
            type="economy"
            icon="💰"
            title={todayTask.economyTask.title}
            description={todayTask.economyTask.description}
            detail={todayTask.economyTask.goal}
            done={!!economyDone}
            onToggle={() => toggleTask(`day${currentDay}-economy`)}
          />
        </div>

        {buildDone && economyDone && currentDay < 7 && (
          <div style={{
            marginTop: '24px',
            padding: '16px',
            background: 'rgba(80,200,120,0.1)',
            border: '1px solid rgba(80,200,120,0.3)',
            borderRadius: '8px',
            textAlign: 'center',
            color: '#50c878',
          }}>
            ✅ Today&apos;s tasks complete! Tomorrow&apos;s tasks are now unlocked.
          </div>
        )}

        {/* Previous days */}
        {currentDay > 1 && (
          <div style={{ marginTop: '32px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#e8d5b0', marginBottom: '12px' }}>
              Completed Days
            </h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {JOURNEY_TASKS.slice(0, currentDay - 1).map(t => (
                <div key={t.day} style={{
                  padding: '8px 16px',
                  background: 'rgba(80,200,120,0.1)',
                  border: '1px solid rgba(80,200,120,0.3)',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: '#50c878',
                }}>
                  ✅ Day {t.day}: {t.buildTask.title}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TaskCard({
  type, icon, title, description, detail, done, onToggle
}: {
  type: string;
  icon: string;
  title: string;
  description: string;
  detail: string;
  done: boolean;
  onToggle: () => void;
}) {
  const color = type === 'build' ? '#c8a96e' : '#50c878';
  return (
    <div style={{
      background: '#12121a',
      border: `1px solid ${done ? color + '40' : '#2a2a3a'}`,
      borderRadius: '8px',
      padding: '20px',
      opacity: done ? 0.8 : 1,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <span style={{ fontSize: '20px' }}>{icon}</span>
        <span style={{ fontSize: '11px', color, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700' }}>
          {type === 'build' ? 'Build Task' : 'Economy Task'}
        </span>
      </div>
      <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#e8d5b0', marginBottom: '8px' }}>
        {title}
      </h3>
      <p style={{ fontSize: '13px', color: '#8a8aaa', marginBottom: '8px' }}>{description}</p>
      <div style={{
        background: '#0a0a12',
        border: '1px solid #2a2a3a',
        borderRadius: '4px',
        padding: '10px',
        fontSize: '12px',
        color: '#6b6b8a',
        lineHeight: '1.6',
        marginBottom: '16px',
      }}>
        💡 {detail}
      </div>
      <button
        onClick={onToggle}
        style={{
          width: '100%',
          padding: '10px',
          background: done ? `${color}20` : '#1a1a2a',
          border: `1px solid ${done ? color : '#3a3a5a'}`,
          borderRadius: '4px',
          color: done ? color : '#8a8aaa',
          fontSize: '13px',
          fontWeight: '600',
          cursor: 'pointer',
        }}
      >
        {done ? '✅ Completed' : '⬜ Mark as Complete'}
      </button>
    </div>
  );
}
