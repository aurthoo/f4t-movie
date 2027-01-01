import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { tmdbCatalog } from "../../integrations/metadata";

export const discoveryKeys = {
  all: ["movie-discovery"] as const,
  trending: () => [...discoveryKeys.all, "trending"] as const,
  search: (query: string) => [...discoveryKeys.all, "search", query] as const,
  genres: () => [...discoveryKeys.all, "genres"] as const,
  details: (id: number) => [...discoveryKeys.all, "details", id] as const,
  recommendations: (id: number) => [...discoveryKeys.all, "recommendations", id] as const
};

export function useTrendingMovies() {
  return useInfiniteQuery({
    queryKey: discoveryKeys.trending(),
    queryFn: ({ pageParam, signal }) => tmdbCatalog.getTrendingMovies(pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    staleTime: 10 * 60 * 1000
  });
}

export function useMovieSearch(query: string) {
  const normalizedQuery = query.trim();
  return useInfiniteQuery({
    queryKey: discoveryKeys.search(normalizedQuery),
    queryFn: ({ pageParam, signal }) => tmdbCatalog.searchMovies(normalizedQuery, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled: normalizedQuery.length >= 2,
    staleTime: 5 * 60 * 1000
  });
}

export function useMovieGenres() {
  return useQuery({ queryKey: discoveryKeys.genres(), queryFn: () => tmdbCatalog.getGenres(), staleTime: 24 * 60 * 60 * 1000 });
}

export function useMovieDetails(id: number | null) {
  return useQuery({
    queryKey: discoveryKeys.details(id ?? 0),
    queryFn: () => tmdbCatalog.getMovieDetails(id!),
    enabled: id !== null,
    staleTime: 60 * 60 * 1000
  });
}

export function useMovieRecommendations(id: number | null) {
  return useQuery({
    queryKey: discoveryKeys.recommendations(id ?? 0),
    queryFn: () => tmdbCatalog.getRecommendations(id!),
    enabled: id !== null,
    staleTime: 60 * 60 * 1000
  });
}
