# Read the sample file
with open("input.txt", "r") as f:
    lines = f.read().strip().split("\n")

# Create 2D array map
map_grid = [list(line) for line in lines]

# Find starting position (S)
start_pos = None
for row_idx, row in enumerate(map_grid):
    for col_idx, cell in enumerate(row):
        if cell == "S":
            start_pos = (row_idx, col_idx)
            break
    if start_pos:
        break

# Find all caret positions (^)
caret_positions = []
for row_idx, row in enumerate(map_grid):
    for col_idx, cell in enumerate(row):
        if cell == "^":
            caret_positions.append((row_idx, col_idx))

# Display results
print(f"Map dimensions: {len(map_grid)} rows x {len(map_grid[0])} columns")
print(f"Starting position (S): {start_pos}")
print(f"Number of carets (^): {len(caret_positions)}")
print(f"Caret positions: {caret_positions}")
print()

# Print map with colors
# ANSI color codes
RESET = "\033[0m"
RED = "\033[91m"  # For S (start)
YELLOW = "\033[93m"  # For ^ (carets)
CYAN = "\033[96m"  # For . (empty spaces)
GREEN = "\033[92m"  # For | (vertical lines)

print("Map with colors:")
for row in map_grid:
    for cell in row:
        if cell == "S":
            print(f"{RED}{cell}{RESET}", end="")
        elif cell == "^":
            print(f"{YELLOW}{cell}{RESET}", end="")
        elif cell == ".":
            print(f"{CYAN}{cell}{RESET}", end="")
        elif cell == "|":
            print(f"{GREEN}{cell}{RESET}", end="")
        else:
            print(cell, end="")
    print()  # New line after each row


split_count = 0

if start_pos is not None:
    for row_index, rows in enumerate(map_grid):
        if row_index == start_pos[0] and row_index + 1 < len(map_grid):
            map_grid[row_index + 1][start_pos[1]] = "1"
            continue
        else:
            for col_index, cell in enumerate(rows):
                if str.isdigit(cell) and row_index + 1 < len(map_grid):
                    if map_grid[row_index + 1][col_index] != "^":
                        if str.isdigit(map_grid[row_index + 1][col_index]):
                            map_grid[row_index + 1][col_index] = str(
                                int(map_grid[row_index + 1][col_index])
                                + int(map_grid[row_index][col_index])
                            )
                        else:
                            map_grid[row_index + 1][col_index] = map_grid[row_index][
                                col_index
                            ]
                    else:
                        split_count = split_count + 1
                        if str.isdigit(map_grid[row_index + 1][col_index + 1]):
                            map_grid[row_index + 1][col_index + 1] = str(
                                int(map_grid[row_index + 1][col_index + 1])
                                + int(map_grid[row_index][col_index])
                            )
                        else:
                            map_grid[row_index + 1][col_index + 1] = map_grid[
                                row_index
                            ][col_index]

                        if str.isdigit(map_grid[row_index + 1][col_index - 1]):
                            map_grid[row_index + 1][col_index - 1] = str(
                                int(map_grid[row_index + 1][col_index - 1])
                                + int(map_grid[row_index][col_index])
                            )
                        else:
                            map_grid[row_index + 1][col_index - 1] = map_grid[
                                row_index
                            ][col_index]


print()
print("Map after processing:")
for row in map_grid:
    for cell in row:
        if cell == "S":
            print(f"{RED}{cell}{RESET}", end="")
        elif cell == "^":
            print(f"{YELLOW}{cell}{RESET}", end="")
        elif cell == ".":
            print(f"{CYAN}{cell}{RESET}", end="")
        elif cell == "|":
            print(f"{GREEN}{cell}{RESET}", end="")
        else:
            print(cell, end="")
    print()  # New line after each row
print(split_count)


# Sum all numbers in the last line
last_row = map_grid[-1]
total = sum(int(cell) for cell in last_row if str.isdigit(cell))
print(f"Sum of numbers in last line: {total}")
