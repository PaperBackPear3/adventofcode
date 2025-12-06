with open("input.txt", "r") as f:
    content = f.read()

# Split by empty line
parts = content.split("\n\n")

# First part: rangeIDs (format: start-end)
rangeIDs = []
for line in parts[0].strip().split("\n"):
    if line:
        rangeIDs.append(line)

# Second part: FreshIDS (individual numbers)
FreshIDS = []
for line in parts[1].strip().split("\n"):
    if line:
        FreshIDS.append(int(line))

print(f"\nFirst few rangeIDs: {rangeIDs}")
print(f"First few FreshIDS: {FreshIDS}")


# clean overlapping IDS
def merge_ranges(ranges):
    """Merge overlapping or adjacent ranges."""
    if not ranges:
        return []

    # Parse ranges into tuples and sort by start position
    parsed = []
    for r in ranges:
        start, end = map(int, r.split("-"))
        parsed.append((start, end))

    parsed.sort()  # Sort by start position

    merged = [parsed[0]]

    for current_start, current_end in parsed[1:]:
        last_start, last_end = merged[-1]

        # Check if current range overlaps or touches the last merged range
        if current_start <= last_end + 1:  # +1 for adjacent ranges
            # Merge by extending the end if needed
            merged[-1] = (last_start, max(last_end, current_end))
        else:
            # No overlap, add as separate range
            merged.append((current_start, current_end))

    return merged


# Merge overlapping ranges
merged_ranges = merge_ranges(rangeIDs)

count = 0
for id in FreshIDS:
    for min, max in merged_ranges:
        if id >= min and id <= max:
            count = count + 1

print(count)


def part2(ranges):
    sum = 0
    for min, max in ranges:
        sum += (max - min) + 1
    print(sum)


part2(merged_ranges)
