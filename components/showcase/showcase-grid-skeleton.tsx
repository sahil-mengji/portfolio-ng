import styles from "./showcase.module.css"
export function ShowcaseGridSkeleton() {
  return (
    <div
      className={styles.projectGrid}
      aria-label="Loading projects"
      aria-busy="true"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className={styles.skeleton}
          style={{ opacity: index % 2 ? 0.5 : 0.8 }}
        >
          <span />
        </div>
      ))}
    </div>
  )
}
