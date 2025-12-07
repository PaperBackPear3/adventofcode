with open("sample.txt", "r") as f:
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

# Parse each column by character position
# Numbers are separated by spaces, so we need to identify column boundaries
# Split by spaces but track positions
columns = {}  # position -> list of digits (as strings)

for row in rows:
    col_idx = 0
    current_num = ""
    for char_idx, char in enumerate(row):
        if char == ' ':
            if current_num:
                # End of number
                if col_idx not in columns:
                    columns[col_idx] = []
                columns[col_idx].append(current_num)
                col_idx += 1
                current_num = ""
        else:
            current_num += char
    # Don't forget the last number on the line
    if current_num:
        if col_idx not in columns:
            columns[col_idx] = []
        columns[col_idx].append(current_num)

print("\nColumns (as strings):")
for col_idx in sorted(columns.keys()):
    print(f"Column {col_idx}: {columns[col_idx]}")

# Now process each column: take rightmost digits to form numbers
res = 0
for col_idx in sorted(columns.keys()):
    col_strings = columns[col_idx]
    
    # Find max length
    max_digits = max(len(s) for s in col_strings) if col_strings else 0
    
    # Extract rightmost digits to form numbers
    numbers = []
    for digit_pos in range(max_digits):
        # Take the rightmost digit from each number that still has digits
        digits = []
        for num_str in col_strings:
            right_pos = len(num_str) - 1 - digit_pos
            if right_pos >= 0:
                digits.append(num_str[right_pos])
        
        if digits:
            numbers.append(int("".join(digits)))
    
    print(f"\nColumn {col_idx} numbers: {numbers}")
    
    # Apply operation
    if col_idx < len(operations):
        op = operations[col_idx]
        if op == "+":
            result = sum(numbers)
        elif op == "*":
            result = 1
            for num in numbers:
                result *= num
        else:
            result = 0
        print(f"Column {col_idx} operation '{op}': {result}")
        res += result

print(f"\nFinal result: {res}")
