import { createServer } from 'node:http';

const show = {
  id: 100,
  name: 'Evening Signal',
  premiered: '2024-01-03',
  averageRuntime: 40,
  genres: ['Drama'],
  summary: '<p>A test series with three episodes.</p>',
};
const episodes = ['First light', 'Long night', 'Dawn'].map((name, index) => ({
  name,
  season: 1,
  number: index + 1,
  runtime: 40,
}));

createServer((request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  let body;
  switch (url.pathname) {
    case '/search/shows':
      body = url.searchParams.get('q')?.toLowerCase() === 'evening signal' ? [{ show }] : [];
      break;
    case '/shows/100':
      body = show;
      break;
    case '/shows/100/episodes':
      body = episodes;
      break;
    case '/shows/100/seasons':
      body = [];
      break;
    default:
      response.writeHead(404).end();
      return;
  }
  response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
}).listen(18092, '127.0.0.1');
