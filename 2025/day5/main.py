with open("sample.txt", "r") as f:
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
