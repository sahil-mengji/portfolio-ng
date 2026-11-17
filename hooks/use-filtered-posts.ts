import type { BlogPostPreview } from "@/lib/dummy-data"

import { useSearchQuery } from "./use-search-query"

const normalize = (text: string) => text.toLowerCase().replaceAll(" ", "")

const matchesQuery = (post: BlogPostPreview, normalizedQuery: string) => {
  const normalizedTitle = normalize(post.title)
  const normalizedDescription = normalize(post.excerpt)

  return (
    normalizedTitle.includes(normalizedQuery) ||
    normalizedDescription.includes(normalizedQuery)
  )
}

const searchPosts = (posts: BlogPostPreview[], query: string | null) => {
  if (!query) return posts

  const normalizedQuery = normalize(query)
  return posts.filter((post) => matchesQuery(post, normalizedQuery))
}

export function useFilteredPosts(posts: BlogPostPreview[]) {
  const { query } = useSearchQuery()
  return searchPosts(posts, query)
}
