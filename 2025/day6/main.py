with open("input.txt", "r") as f:
    lines = f.read().split("\n")

# Remove empty lines from the end
while lines and not lines[-1].strip():
    lines.pop()

# Last line goes to operations array
operations = lines[-1].split()

# Read numbers as strings, preserving spaces
rows = []
for line in lines[:-1]:
    rows.append(line)

print("Raw rows:")
for row in rows:
    print(f"'{row}'")

# Find the maximum line length to know column positions
max_len = max(len(row) for row in rows) if rows else 0

# Parse character by character - each character position is a column
columns = {}  # character_position -> list of digits from each row

for row in rows:
    for char_idx, char in enumerate(row):
        if char != " ":  # Only collect non-space characters (digits)
            if char_idx not in columns:
                columns[char_idx] = []
            columns[char_idx].append(char)

print("\nColumns (by character position):")
for col_idx in sorted(columns.keys()):
    print(f"Position {col_idx}: {columns[col_idx]}")

# Group adjacent character positions into number columns
# Each group of consecutive positions forms one number
number_columns = []
current_group = []
last_pos = -2

for pos in sorted(columns.keys()):
    if pos == last_pos + 1:
        # Continue current group
        current_group.append(pos)
    else:
        # Start new group
        if current_group:
            number_columns.append(current_group)
        current_group = [pos]
    last_pos = pos

if current_group:
    number_columns.append(current_group)

print("\nNumber columns (grouped positions):")
for i, group in enumerate(number_columns):
    print(f"Column {i}: positions {group}")

# Now for each number column, collect digits and form numbers
res = 0
for col_idx, positions in enumerate(number_columns):
    # For each position in this number column, collect all digits from all rows
    # Then read from bottom to top (reverse order) to form the number
    digits_by_position = []

    for pos in positions:
        # Collect all digits at this position from all rows (bottom to top)
        digits_at_pos = columns[pos]
        digits_by_position.append("".join(digits_at_pos))

    # Apply operation
    if col_idx < len(operations):
        op = operations[col_idx]
        print(f"  Column {col_idx}: digits_by_position = {digits_by_position}")
        print(f"  Operation: {op}")

        if op == "*":
            # Multiply all numbers in digits_by_position
            number = 1
            for digit_str in digits_by_position:
                number *= int(digit_str)
        else:  # op == "+"
            # Sum all numbers in digits_by_position
            number = 0
            for digit_str in digits_by_position:
                number += int(digit_str)

        print(f"  Result: {number}")
        res += number
    else:
        # No operation specified, skip
        pass

print(f"\nFinal result: {res}")
