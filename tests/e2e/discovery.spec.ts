import { expect, test, type Page } from "@playwright/test";

const movie = {
  id: 101,
  title: "The Test Voyage",
  original_title: "The Test Voyage",
  overview: "A browser-tested adventure across a cinematic universe.",
  poster_path: null,
  backdrop_path: null,
  release_date: "2026-05-14",
  vote_average: 8.2,
  vote_count: 420,
  genre_ids: [12, 878],
  original_language: "en",
  popularity: 99
};

const moviePage = (results: typeof movie[]) => ({
  page: 1,
  total_pages: 1,
  total_results: results.length,
  results
});

async function mockTmdb(page: Page) {
  await page.route("https://api.themoviedb.org/3/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    let body: unknown;

    if (path === "/3/trending/movie/week") {
      body = moviePage([movie]);
    } else if (path === "/3/search/movie") {
      body = moviePage([{ ...movie, id: 202, title: "Search Result Movie" }]);
    } else if (path === "/3/genre/movie/list") {
      body = { genres: [{ id: 12, name: "Adventure" }, { id: 878, name: "Science Fiction" }] };
    } else if (path === "/3/movie/101") {
      body = {
        ...movie,
        genres: [{ id: 12, name: "Adventure" }, { id: 878, name: "Science Fiction" }],
        runtime: 118,
        status: "Released",
        tagline: "A test worth watching",
        homepage: null,
        budget: 0,
        revenue: 0
      };
    } else if (path.endsWith("/recommendations")) {
      body = moviePage([]);
    } else {
      body = {};
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body)
    });
  });
}

test("standalone discovery renders movie catalog and opens details", async ({ page }) => {
  await mockTmdb(page);
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Discover movies" })).toBeVisible();
  await expect(page.getByRole("button", { name: "View details for The Test Voyage" })).toBeVisible();

  await page.getByRole("button", { name: "View details for The Test Voyage" }).click();
  const dialog = page.getByRole("dialog", { name: "The Test Voyage" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("A browser-tested adventure across a cinematic universe.")).toBeVisible();
  await expect(dialog.getByText("Standalone viewing")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("movie search uses the search catalog and displays matching results", async ({ page }) => {
  await mockTmdb(page);
  await page.goto("/");

  const search = page.getByRole("searchbox", { name: "Search movies by title" });
  await search.fill("Search Result");

  await expect(page.getByRole("heading", { name: "Results for “Search Result”" })).toBeVisible();
  await expect(page.getByRole("button", { name: "View details for Search Result Movie" })).toBeVisible();
});

test("mobile discovery has no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await mockTmdb(page);
  await page.goto("/");

  await expect(page.getByRole("button", { name: "View details for The Test Voyage" })).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth
  }));

  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});
