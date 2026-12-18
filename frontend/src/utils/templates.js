export const TEMPLATES = [
  {
    id: "hello-js",
    label: "Hello World (JavaScript)",
    files: [{ name: "main.js", content: "console.log('Hello, LoomCode!');\n" }],
  },
  {
    id: "fib-js",
    label: "Fibonacci (JavaScript)",
    files: [
      {
        name: "fibonacci.js",
        content:
          "function fibonacci(n) {\n" +
          "  if (n <= 1) return n;\n" +
          "  return fibonacci(n - 1) + fibonacci(n - 2);\n" +
          "}\n\n" +
          "console.log(fibonacci(10));\n",
      },
    ],
  },
  {
    id: "twosum-js",
    label: "Two Sum (JavaScript)",
    files: [
      {
        name: "solution.js",
        content:
          "function twoSum(nums, target) {\n" +
          "  const seen = new Map();\n" +
          "  for (let i = 0; i < nums.length; i++) {\n" +
          "    const need = target - nums[i];\n" +
          "    if (seen.has(need)) return [seen.get(need), i];\n" +
          "    seen.set(nums[i], i);\n" +
          "  }\n" +
          "  return [];\n" +
          "}\n\n" +
          "console.log(twoSum([2, 7, 11, 15], 9));\n",
      },
    ],
  },
  {
    id: "hello-py",
    label: "Hello World (Python)",
    files: [{ name: "main.py", content: "print('Hello, LoomCode!')\n" }],
  },
];
