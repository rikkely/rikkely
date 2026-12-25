// 取数：过去一年的每一天，和每个仓库的星星
import { readFileSync } from 'node:fs';
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const QUERY = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount contributionLevel}}}}
repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){nodes{name stargazerCount primaryLanguage{name}}}}}`;

export async function gather(me, file) {
  let j;
  if (file) j = JSON.parse(readFileSync(file, 'utf8'));
  else {
    const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'knit' }, body: JSON.stringify({ query: QUERY, variables: { login: me.login } }) });
    j = await r.json(); if (!r.ok || j.errors) throw new Error(`GitHub 没给数据：${r.status} ${JSON.stringify(j.errors || j.message)}`);
  }
  const u = j.data.user, cal = u.contributionsCollection.contributionCalendar;
  const weeks = cal.weeks.map((w) => { const d = Array(7).fill(null); for (const x of w.contributionDays) d[x.weekday] = { date: x.date, count: x.contributionCount, level: LEVEL[x.contributionLevel] }; return d; });
  return { year: { weeks, total: cal.totalContributions, until: weeks.at(-1).filter(Boolean).at(-1).date }, repos: Object.fromEntries(u.repositories.nodes.map((r) => [r.name, { stars: r.stargazerCount, language: r.primaryLanguage?.name || '' }])) };
}
