from pathlib import Path


def read_input(filename: str = "input.txt") -> tuple[str, int, int]:
    path = Path(__file__).parent / filename
    with open(path, "r", encoding="utf-8") as f:
        values = [line.split(":", 1)[1].strip() for line in f if line.strip()]

    seed = values[0]
    password_start = int(values[1])
    password_length = int(values[2])
    return seed, password_start, password_length


def posInBlockAndBlock(index):
    i = 0
    while index > i:
        index = index - i
        i = i + 1

    return index, i


def char_at(seed: str, pos: int) -> str:
    seed_len = len(seed)
    while pos > seed_len:
        p, block = posInBlockAndBlock(pos - seed_len)
        pos = 2 * block - p
    return seed[pos - 1]


def part2(seed: str, password_start: int, password_length: int) -> str:
    real_start = 100_000_000_000_000 + password_start
    return "".join(
        char_at(seed, real_start + offset) for offset in range(password_length)
    )


if __name__ == "__main__":
    seed, password_start, password_length = read_input()
    print("part 2:", part2(seed, password_start, password_length))
