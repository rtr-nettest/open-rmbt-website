import { extend } from "./extend"

class Animal {
  constructor(public name: string) {}
  speak() {
    return `${this.name} speaks`
  }
}

describe("extend", () => {
  it("preserves the prototype chain and its methods", () => {
    const cat = new Animal("cat")
    const extended = extend<Animal>(cat, {})
    expect(extended).toBeInstanceOf(Animal)
    expect(extended.speak()).toBe("cat speaks")
  })

  it("merges extra properties onto the copy", () => {
    const cat = new Animal("cat")
    const extended = extend<Animal & { age: number }>(cat, { age: 3 })
    expect(extended.age).toBe(3)
    expect(extended.name).toBe("cat")
  })

  it("does not mutate the source object", () => {
    const cat = new Animal("cat")
    extend<Animal>(cat, { name: "dog" })
    expect(cat.name).toBe("cat")
  })

  it("applies later arguments with higher precedence", () => {
    const base = { a: 1 }
    const extended = extend<{ a: number }>(base, { a: 2 }, { a: 3 })
    expect(extended.a).toBe(3)
  })
})
