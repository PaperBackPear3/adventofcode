with open("input.txt", "r") as f:
    lines = f.read().strip().split("\n")

# Last line goes to operations array
operations = lines[-1].split()

# Read numbers from rows and organize by columns
rows = []
for line in lines[:-1]:
    rows.append([int(x) for x in line.split()])

# Transpose to get columns
input_data = []
if rows:
    num_cols = len(rows[0])
    for col_idx in range(num_cols):
        column = [rows[row_idx][col_idx] for row_idx in range(len(rows))]
        input_data.append(column)

print("Input:", input_data)
print("Operations:", operations)

# Perform operations on each column
results = []
for i, column in enumerate(input_data):
    if i < len(operations):
        op = operations[i]
        if op == "+":
            result = sum(column)
        elif op == "*":
            result = 1
            for num in column:
                result *= num
        else:
            result = 0
        results.append(result)
        print(f"Column {i} {op}: {result}")

print("\nResults:", results)
print("\nResults:", sum(results))
