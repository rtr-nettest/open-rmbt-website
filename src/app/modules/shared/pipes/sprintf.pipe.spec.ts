import { SprintfPipe } from "./sprintf.pipe"

describe("SprintfPipe", () => {
  const pipe = new SprintfPipe()

  it("substitutes positional placeholders", () => {
    expect(pipe.transform("Hello %0 and %1", "Alice", "Bob")).toBe(
      "Hello Alice and Bob"
    )
  })

  it("leaves the string unchanged when no args are given", () => {
    expect(pipe.transform("nothing to replace")).toBe("nothing to replace")
  })
})
