// Code khung cho từng ngôn ngữ. Mọi bài đều đọc dữ liệu từ stdin và in kết quả ra stdout.
export const LANG_LABEL = {
  javascript: 'JavaScript',
  python: 'Python 3',
  cpp: 'C++17',
  java: 'Java',
};

export const TEMPLATES = {
  javascript: `// Đọc toàn bộ dữ liệu vào từ stdin, in kết quả ra stdout.
const lines = require('fs').readFileSync(0, 'utf8').replace(/\\r/g, '').split('\\n');

function solve(lines) {
  // Viết lời giải ở đây
  return '';
}

console.log(solve(lines));
`,
  python: `import sys


def solve(lines):
    # Viết lời giải ở đây
    return ""


if __name__ == "__main__":
    # Đọc toàn bộ dữ liệu vào từ stdin, in kết quả ra stdout.
    print(solve(sys.stdin.read().split("\\n")))
`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Đọc dữ liệu vào từ cin, in kết quả ra cout.

    return 0;
}
`,
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);

        // Đọc dữ liệu vào bằng in, in kết quả bằng System.out.

    }
}
`,
};
