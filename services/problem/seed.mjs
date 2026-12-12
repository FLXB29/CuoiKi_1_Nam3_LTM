// Bộ đề mẫu. Mọi đề đều đọc từ stdin và in ra stdout. Hai test đầu của mỗi đề là ví dụ hiển thị cho ứng viên.
const fizzbuzz = (n) =>
  Array.from({ length: n }, (_, i) => {
    const k = i + 1;
    return k % 15 === 0 ? 'FizzBuzz' : k % 3 === 0 ? 'Fizz' : k % 5 === 0 ? 'Buzz' : String(k);
  }).join('\n');

export const SEED = [
  {
    title: 'Tổng hai số',
    difficulty: 'easy',
    description:
      'Cho hai số nguyên `a` và `b` trên cùng một dòng, cách nhau một dấu cách.\n\nIn ra tổng `a + b`.\n\n**Giới hạn:** `-2 * 10^9 <= a, b <= 2 * 10^9`. Lưu ý tổng có thể vượt quá kiểu số nguyên 32 bit.',
    tests: [
      ['1 2', '3'],
      ['-5 5', '0'],
      ['2000000000 2000000000', '4000000000'],
      ['0 0', '0'],
      ['-2000000000 -2000000000', '-4000000000'],
    ],
  },
  {
    title: 'Đảo ngược chuỗi',
    difficulty: 'easy',
    description:
      'Cho một dòng văn bản (có thể chứa dấu cách).\n\nIn ra dòng đó theo thứ tự ký tự ngược lại.\n\n**Giới hạn:** độ dài không quá `10^5` ký tự, chỉ gồm chữ cái tiếng Anh, chữ số và dấu cách.',
    tests: [
      ['hello', 'olleh'],
      ['abc def', 'fed cba'],
      ['a', 'a'],
      ['racecar', 'racecar'],
      ['Lap trinh mang 2026', '6202 gnam hnirt paL'],
    ],
  },
  {
    title: 'FizzBuzz',
    difficulty: 'easy',
    description:
      'Cho số nguyên dương `n`.\n\nVới mỗi số từ `1` đến `n`, in trên một dòng:\n\n- `FizzBuzz` nếu số đó chia hết cho cả 3 và 5\n- `Fizz` nếu chỉ chia hết cho 3\n- `Buzz` nếu chỉ chia hết cho 5\n- chính số đó trong các trường hợp còn lại\n\n**Giới hạn:** `1 <= n <= 10^4`.',
    tests: [
      ['5', fizzbuzz(5)],
      ['15', fizzbuzz(15)],
      ['1', fizzbuzz(1)],
      ['100', fizzbuzz(100)],
    ],
  },
  {
    title: 'Số nguyên tố',
    difficulty: 'easy',
    description:
      'Cho số nguyên `n`.\n\nIn `YES` nếu `n` là số nguyên tố, ngược lại in `NO`.\n\n**Giới hạn:** `1 <= n <= 2 * 10^9`. Lời giải thử mọi ước từ 2 đến `n - 1` sẽ quá thời gian.',
    tests: [
      ['2', 'YES'],
      ['1', 'NO'],
      ['97', 'YES'],
      ['100', 'NO'],
      ['1000000007', 'YES'],
      ['999999999', 'NO'],
    ],
  },
  {
    title: 'Dãy ngoặc hợp lệ',
    difficulty: 'medium',
    description:
      'Cho một chuỗi chỉ gồm các ký tự `(`, `)`, `[`, `]`, `{`, `}`.\n\nChuỗi hợp lệ khi mọi ngoặc mở đều được đóng bằng đúng loại ngoặc và theo đúng thứ tự.\n\nIn `YES` nếu chuỗi hợp lệ, ngược lại in `NO`.\n\n**Giới hạn:** độ dài từ 1 đến `10^5`.',
    tests: [
      ['()[]{}', 'YES'],
      ['(]', 'NO'],
      ['([{}])', 'YES'],
      ['(((', 'NO'],
      ['){', 'NO'],
      ['([)]', 'NO'],
    ],
  },
  {
    title: 'Hai số có tổng bằng K',
    difficulty: 'medium',
    description:
      'Dòng đầu chứa hai số nguyên `n` và `k`. Dòng thứ hai chứa `n` số nguyên của mảng `a` (đánh chỉ số từ 0).\n\nBiết rằng có **đúng một** cặp chỉ số `i < j` sao cho `a[i] + a[j] = k`. In ra `i` và `j` cách nhau một dấu cách.\n\n**Giới hạn:** `2 <= n <= 10^5`. Hãy thử nghĩ lời giải nhanh hơn `O(n^2)`.',
    tests: [
      ['4 9\n2 7 11 15', '0 1'],
      ['3 6\n3 2 4', '1 2'],
      ['2 6\n3 3', '0 1'],
      ['5 -3\n1 -4 6 0 9', '0 1'],
      ['6 100\n10 20 30 40 60 95', '3 4'],
    ],
  },
  {
    title: 'Đoạn con có tổng lớn nhất',
    difficulty: 'medium',
    description:
      'Dòng đầu chứa số nguyên `n`. Dòng thứ hai chứa `n` số nguyên.\n\nIn ra tổng lớn nhất của một đoạn con liên tiếp **không rỗng** trong dãy.\n\n**Giới hạn:** `1 <= n <= 10^5`, mỗi phần tử có giá trị tuyệt đối không quá `10^4`.',
    tests: [
      ['9\n-2 1 -3 4 -1 2 1 -5 4', '6'],
      ['5\n1 2 3 4 5', '15'],
      ['1\n-7', '-7'],
      ['4\n-1 -2 -3 -4', '-1'],
      ['6\n5 -9 6 -2 3 -1', '7'],
    ],
  },
];
