with open("input.txt", "r") as f:
    lines = f.read().splitlines()

results = []
for line in lines:
    numbers = [int(char) for char in line]
    numbers_without_last = numbers[:-1]
    first_spot = max(numbers_without_last)
    max_index = numbers.index(first_spot)

    # Start from max_index and find the biggest number from that point onwards
    remaining_numbers = numbers[max_index + 1 :]
    second_max = max(remaining_numbers)

    # Combine the two numbers: first_max and second_max
    combined = int(str(first_spot) + str(second_max))
    results.append(combined)

print(sum(results))
