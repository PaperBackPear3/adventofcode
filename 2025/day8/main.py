class boxCoordinates:
    def __init__(self, x, y, z):
        self.x = x
        self.y = y
        self.z = z


def read_boxes(filename):
    result = []
    with open(filename, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                x, y, z = map(int, line.split(","))
                result.append(boxCoordinates(x, y, z))
    return result


def calcDistance(box1: boxCoordinates, box2: boxCoordinates) -> float:
    dx = (box1.x - box2.x) ** 2
    dy = (box1.y - box2.y) ** 2
    dz = (box1.z - box2.z) ** 2

    return (dx + dy + dz) ** 0.5


# Read the boxes from sample.txt
boxes = read_boxes("sample.txt")

circuits = set()

# Find the closest pair of boxes
min_distance = float("inf")
closest_pair = None

for i, box1 in enumerate(boxes):
    for j in range(i + 1, len(boxes)):
        # Skip if pair already exists in circuits (in either direction)
        if (i, j) in circuits or (j, i) in circuits:
            continue

        distance = calcDistance(box1, boxes[j])
        if distance < min_distance:
            min_distance = distance
            closest_pair = (i, j)

if closest_pair:
    i, j = closest_pair
    box1 = boxes[i]
    box2 = boxes[j]
    print(f"Closest pair of boxes:")
    print(f"  Box {i}: ({box1.x}, {box1.y}, {box1.z})")
    print(f"  Box {j}: ({box2.x}, {box2.y}, {box2.z})")
    print(f"  Distance: {min_distance:.2f}")

    # Check if pair is already in circuits set
    if closest_pair in circuits:
        print("  This pair is already in the circuits set. Skipping.")
    else:
        circuits.add(closest_pair)
        print("  This pair has been added to the circuits set.")
