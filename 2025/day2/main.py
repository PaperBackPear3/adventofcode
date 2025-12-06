def read_input(filename):
    with open(filename, "r") as f:
        line = f.readline()
        items = line.strip().split(",")
        pairs = []
        for item in items:
            start, end = map(int, item.split("-"))
            pairs.append((start, end))
    return pairs


# Example usage:
input_data = read_input("input.txt")

temp = []
for value in input_data:
    for num in range(value[0], value[1] + 1):
        temp.append(num)

split_pairs = []
for num in temp:
    num_str = str(num)
    if len(num_str) % 2 == 0:  # Only split if even length
        mid = len(num_str) // 2
        first_half = int(num_str[:mid])
        second_half = int(num_str[mid:])
        if first_half == second_half:
            split_pairs.append((first_half, second_half))

print(split_pairs)


total = sum(int(str(first) + str(second)) for first, second in split_pairs)
print(total)
