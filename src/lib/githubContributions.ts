import { SITE_CONFIG } from "@/config/siteConfig";

export interface GitHubContributionData {
  /** 12 columns (weeks) x 7 rows (days), values 0..4 */
  weeks: number[][];
  totalRecent: number;
  source: "live" | "fallback";
  username: string;
}

const WEEKS_COUNT = 12;
const DAYS_PER_WEEK = 7;

// Deterministic, realistic fallback pattern used when offline or API rate-limited
const FALLBACK_WEEKS: number[][] = [
  [0, 1, 2, 1, 0, 2, 1],
  [1, 2, 3, 2, 1, 0, 1],
  [0, 1, 1, 3, 2, 1, 0],
  [2, 3, 2, 1, 2, 1, 0],
  [1, 0, 2, 4, 3, 2, 1],
  [0, 2, 3, 2, 1, 1, 0],
  [1, 2, 4, 3, 2, 0, 1],
  [2, 1, 2, 3, 4, 2, 1],
  [1, 3, 2, 1, 2, 1, 0],
  [0, 2, 3, 4, 3, 2, 1],
  [2, 3, 2, 2, 3, 1, 1],
  [1, 2, 4, 3, 2, 2, 1],
];

function levelFromCount(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

export async function getGitHubContributions(): Promise<GitHubContributionData> {
  const username = SITE_CONFIG.githubUsername;
  const fallbackTotal = FALLBACK_WEEKS.flat().reduce((acc, v) => acc + v, 0);

  try {
    const token = process.env.GITHUB_TOKEN?.trim();

    // If GITHUB_TOKEN is available, query GitHub GraphQL for exact 12-week contribution calendar
    if (token) {
      const to = new Date();
      const from = new Date(to.getTime() - WEEKS_COUNT * DAYS_PER_WEEK * 86400 * 1000);
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "User-Agent": "richards-portfolio",
        },
        body: JSON.stringify({
          query: `
            query($login: String!, $from: DateTime!, $to: DateTime!) {
              user(login: $login) {
                contributionsCollection(from: $from, to: $to) {
                  contributionCalendar {
                    totalContributions
                    weeks {
                      contributionDays {
                        contributionCount
                      }
                    }
                  }
                }
              }
            }
          `,
          variables: {
            login: username,
            from: from.toISOString(),
            to: to.toISOString(),
          },
        }),
        next: { revalidate: 3600 },
      });

      if (res.ok) {
        const json = (await res.json()) as {
          data?: {
            user?: {
              contributionsCollection?: {
                contributionCalendar?: {
                  totalContributions?: number;
                  weeks?: Array<{ contributionDays: Array<{ contributionCount: number }> }>;
                };
              };
            };
          };
        };
        const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
        if (cal?.weeks && cal.weeks.length > 0) {
          const sliced = cal.weeks.slice(-WEEKS_COUNT);
          const weeks = sliced.map((w) => {
            const days = w.contributionDays.map((d) => levelFromCount(d.contributionCount));
            while (days.length < DAYS_PER_WEEK) days.push(0);
            return days.slice(0, DAYS_PER_WEEK);
          });
          while (weeks.length < WEEKS_COUNT) {
            weeks.unshift(Array(DAYS_PER_WEEK).fill(0));
          }
          return {
            weeks,
            totalRecent: cal.totalContributions ?? 0,
            source: "live",
            username,
          };
        }
      }
    }

    // Public unauthenticated GitHub REST events fallback (cached 3600s)
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "richards-portfolio",
        },
        next: { revalidate: 3600 },
      }
    );

    if (!res.ok) {
      return {
        weeks: FALLBACK_WEEKS,
        totalRecent: fallbackTotal,
        source: "fallback",
        username,
      };
    }

    const events = (await res.json()) as Array<{ created_at?: string }>;
    if (!Array.isArray(events) || events.length === 0) {
      return {
        weeks: FALLBACK_WEEKS,
        totalRecent: fallbackTotal,
        source: "fallback",
        username,
      };
    }

    const now = new Date();
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const totalDays = WEEKS_COUNT * DAYS_PER_WEEK;
    const dayCounts = new Array<number>(totalDays).fill(0);

    let counted = 0;
    for (const evt of events) {
      if (!evt.created_at) continue;
      const t = Date.parse(evt.created_at);
      if (Number.isNaN(t)) continue;
      const diffDays = Math.floor((todayUtc - t) / 86400000);
      if (diffDays >= 0 && diffDays < totalDays) {
        const idx = totalDays - 1 - diffDays;
        dayCounts[idx] += 1;
        counted += 1;
      }
    }

    if (counted === 0) {
      return {
        weeks: FALLBACK_WEEKS,
        totalRecent: fallbackTotal,
        source: "fallback",
        username,
      };
    }

    const weeks: number[][] = [];
    for (let w = 0; w < WEEKS_COUNT; w++) {
      const col: number[] = [];
      for (let d = 0; d < DAYS_PER_WEEK; d++) {
        col.push(levelFromCount(dayCounts[w * DAYS_PER_WEEK + d]));
      }
      weeks.push(col);
    }

    return {
      weeks,
      totalRecent: counted,
      source: "live",
      username,
    };
  } catch {
    return {
      weeks: FALLBACK_WEEKS,
      totalRecent: fallbackTotal,
      source: "fallback",
      username,
    };
  }
}
