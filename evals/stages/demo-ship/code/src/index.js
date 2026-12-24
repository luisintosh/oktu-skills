export function greeting(args, env = process.env) {
  const at = args.indexOf("--name")
  const hello = env.GREETING || "hello"
  if (at === -1) return "fixture-repo: hello"
  const name = args[at + 1]
  if (!name) throw new Error("--name needs a value, such as --name Ana")
  return `fixture-repo: ${hello}, ${name}`
}

export function main(args = process.argv.slice(2)) {
  try {
    console.log(greeting(args))
  } catch (err) {
    console.error(`fixture-repo: ${err.message}`)
    process.exitCode = 1
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
