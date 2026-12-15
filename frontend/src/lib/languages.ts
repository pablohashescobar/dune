// The worker forwards `language` untouched to the agent inside the Firecracker
// VM, so the repository does not define the supported set. These are suggestions;
// the editor also accepts any other value.
export const LANGUAGE_SUGGESTIONS = ['python', 'javascript', 'go', 'c', 'cpp', 'rust'] as const

export const DEFAULT_LANGUAGE = 'python'

export const STARTER_CODE: Record<string, string> = {
  python: 'print("Hello, Dune!")\n',
  javascript: 'console.log("Hello, Dune!");\n',
  go: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello, Dune!")\n}\n',
  c: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, Dune!\\n");\n    return 0;\n}\n',
  cpp: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, Dune!" << std::endl;\n    return 0;\n}\n',
  rust: 'fn main() {\n    println!("Hello, Dune!");\n}\n',
}
