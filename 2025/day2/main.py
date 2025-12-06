def read_input(filename):
    with open(filename, "r") as f:
        line = f.readline()
        items = line.strip().split(",")
        pairs = []
        for item in items:
            start, end = map(int, item.split("-"))
            pairs.append((start, end))
    return pairs


def is_repeating_pattern(num_str):
    """Check if a number string is made of a repeating pattern."""
    length = len(num_str)
    # Try all possible pattern lengths (from 1 to length//2)
    for pattern_len in range(1, length // 2 + 1):
        # Only check if the pattern divides the length evenly
        if length % pattern_len == 0:
            pattern = num_str[:pattern_len]
            repetitions = length // pattern_len
            # Check if repeating this pattern gives us the original string
            if pattern * repetitions == num_str:
                return True
    return False


# Example usage:
input_data = read_input("input.txt")

temp = []
for value in input_data:
    for num in range(value[0], value[1] + 1):
        temp.append(num)

split_pairs = []
for num in temp:
    num_str = str(num)
    # If the ID is a repeating pattern (invalid), add it to be summed
    if is_repeating_pattern(num_str):
        split_pairs.append(num)
    elif len(num_str) % 2 == 0:  # Only split if even length
        mid = len(num_str) // 2
        first_half = int(num_str[:mid])
        second_half = int(num_str[mid:])
        if first_half == second_half:
            split_pairs.append((first_half, second_half))

print(split_pairs)


total = 0
for item in split_pairs:
    if isinstance(item, tuple):
        total += int(str(item[0]) + str(item[1]))
    else:
        total += item
print(total)
