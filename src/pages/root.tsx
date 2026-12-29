import '../styles.css'

export default function Root({ children }: Route.Props) {
  return (
    <>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="icon" href="data:," />
      {children}
    </>
  )
}
