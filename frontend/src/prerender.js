const SITE_URL = "https://tic-tac-toe-fawn-xi-42.vercel.app";

const pages = {
  "/": {
    title: "HavenPlay | Online Games & Puzzles",
    description:
      "Explore HavenPlay, a growing online gaming platform featuring fun games, challenging puzzles, AI opponents, and multiplayer experiences.",
  },

  "/play": {
    title: "Explore Games | HavenPlay",
    description:
      "Discover classic Tic-Tac-Toe, Ultimate Tic-Tac-Toe, crossword puzzles, and more exciting games on HavenPlay.",
  },

  "/game": {
    title: "Play Tic-Tac-Toe Online | HavenPlay",
    description:
      "Play Tic-Tac-Toe online on HavenPlay. Challenge the AI or enjoy a classic game with friends.",
  },

  "/online": {
    title: "Online Multiplayer | HavenPlay",
    description:
      "Challenge players online in real-time Tic-Tac-Toe multiplayer matches on HavenPlay.",
  },
};

export async function prerender({ url }) {
  const page = pages[url];

  if (!page) {
    throw new Error(`Missing prerender metadata for route: ${url}`);
  }

  return {
    html: "",
    head: {
      title: page.title,
      elements: new Set([
        {
          type: "meta",
          props: {
            name: "description",
            content: page.description,
          },
        },
        {
          type: "link",
          props: {
            rel: "canonical",
            href: `${SITE_URL}${url === "/" ? "/" : url}`,
          },
        },
        {
          type: "meta",
          props: {
            property: "og:title",
            content: page.title,
          },
        },
        {
          type: "meta",
          props: {
            property: "og:description",
            content: page.description,
          },
        },
        {
          type: "meta",
          props: {
            name: "twitter:title",
            content: page.title,
          },
        },
        {
          type: "meta",
          props: {
            name: "twitter:description",
            content: page.description,
          },
        },
      ]),
    },
  };
}
