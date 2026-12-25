// 取数：过去一年的每一天，和每个仓库的星星
import { readFileSync } from 'node:fs';
const QUERY = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}}
repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){nodes{name stargazerCount primaryLanguage{name}}}}}`;

export async function gather(me, file) {
  let j;
  if (file) j = JSON.parse(readFileSync(file, 'utf8'));
  else {
    const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'knit' }, body: JSON.stringify({ query: QUERY, variables: { login: me.login } }) });
    j = await r.json(); if (!r.ok || j.errors) throw new Error(`GitHub 没给数据：${r.status} ${JSON.stringify(j.errors || j.message)}`);
  }
  const u = j.data.user, cal = u.contributionsCollection.contributionCalendar;
  // 颜色和平常的一天比，不和最忙的那天比：GitHub 按最忙的那天分档，忙过一次，剩下的日子就全挤在一个颜色里
  const some = cal.weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)).filter(Boolean).sort((a, b) => a - b), usual = some[some.length >> 1] || 1;
  const level = (n) => !n ? 0 : n < usual ? 1 : n < usual * 1.2 ? 2 : n < usual * 2 ? 3 : 4;
  const weeks = cal.weeks.map((w) => { const d = Array(7).fill(null); for (const x of w.contributionDays) d[x.weekday] = { date: x.date, count: x.contributionCount, level: level(x.contributionCount) }; return d; });
  return { year: { weeks, total: cal.totalContributions, until: weeks.at(-1).filter(Boolean).at(-1).date }, repos: Object.fromEntries(u.repositories.nodes.map((r) => [r.name, { stars: r.stargazerCount, language: r.primaryLanguage?.name || '' }])) };
}
