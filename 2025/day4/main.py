# ANSI color codes
COLORS = {
    ".": "\033[90m",  # Dark gray
    "@": "\033[92m",  # Green
    "X": "\033[91m",  # Red
    "RESET": "\033[0m",
}


def print_colored_grid(grid):
    """Print the grid with colored characters"""
    for row in grid:
        for char in row:
            color = COLORS.get(char.upper(), COLORS.get(char, ""))
            print(f"{color}{char}{COLORS['RESET']}", end="")
        print()  # Newline after each row


# Read input and create NxN grid
grid = []

with open("input.txt", "r") as f:
    for line in f:
        line = line.strip()  # Remove newline character
        row = []
        for char in line:
            row.append(char)
        grid.append(row)

# Print grid dimensions
print(f"Grid size: {len(grid)}x{len(grid[0]) if grid else 0}")
print()

# Find all @ coordinates
paper = []
for row_idx, row in enumerate(grid):
    for col_idx, char in enumerate(row):
        if char == "@":
            paper.append((row_idx, col_idx))

print(f"Found {len(paper)} @ symbols at coordinates: {paper}")
print()

# Check surroundings of each paper
directions = [
    (-1, -1),
    (-1, 0),
    (-1, 1),  # Top row
    (0, -1),
    (0, 1),  # Middle row (left and right)
    (1, -1),
    (1, 0),
    (1, 1),  # Bottom row
]

total_valid = 0
run = 0

while True:
    run += 1
    valid = 0
    print(f"\n--- Run #{run} ---")
    print(f"Starting with {len(paper)} papers")

    idx = 0
    while idx < len(paper):
        row, col = paper[idx]
        count = 0
        adjacent_coords = []

        for dr, dc in directions:
            new_row = row + dr
            new_col = col + dc

            # Check if coordinates are within grid bounds
            if 0 <= new_row < len(grid) and 0 <= new_col < len(grid[0]):
                if grid[new_row][new_col] == "@":
                    count += 1
                    adjacent_coords.append((new_row, new_col))

        if count < 4:
            valid += 1
            grid[row][col] = "X"
            paper.pop(idx)
            print(
                f"  Removed paper at ({row}, {col}): {count} adjacent paper(s) at {adjacent_coords}"
            )
        else:
            idx += 1

    print(f"Valid papers found in run #{run}: {valid}")
    total_valid += valid

    if valid == 0:
        print(f"\nNo more valid papers found. Stopping.")
        break

print(f"\nTotal valid papers across all runs: {total_valid}")

print()

# Print the colored grid
print_colored_grid(grid)
