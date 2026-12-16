import fs from 'node:fs';
import { parseCalendar } from './common.mjs';
import { airstrike } from './airstrike.mjs';

const { GITHUB_TOKEN, GITHUB_USER } = process.env;
if (!GITHUB_TOKEN || !GITHUB_USER) throw new Error('Set GITHUB_TOKEN and GITHUB_USER');

const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
  totalContributions weeks{contributionDays{date weekday contributionCount}}}}}}`;
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'contribution-graph' },
  body: JSON.stringify({ query, variables: { login: GITHUB_USER } }),
});
const json = await res.json();
if (!res.ok || json.errors || !json.data?.user) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(json.errors ?? json)}`);

const cal = parseCalendar(json);
fs.mkdirSync('dist', { recursive: true });
for (const theme of ['dark', 'light']) {
  fs.writeFileSync(`dist/airstrike-${theme}.svg`, airstrike(cal, theme));
  fs.writeFileSync(`dist/airstrike-still-${theme}.svg`, airstrike(cal, theme, true));
}
console.log(`${cal.total} contributions over ${cal.cols} weeks`);
