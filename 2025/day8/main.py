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

circuits = []
MAX_T = 10
count = 0
# Repeat the process 10 times
while count < MAX_T:
    # Find the closest pair of boxes
    min_distance = float("inf")
    closest_pair = None

    for i, box in enumerate(boxes):
        for j in range(i + 1, len(boxes)):
            # Skip if this pair is already in a circuit
            pair = (i, j)
            already_in_circuit = False
            for circuit in circuits:
                if pair in circuit:
                    already_in_circuit = True
                    break

            if already_in_circuit:
                continue

            distance = calcDistance(box, boxes[j])
            if distance < min_distance:
                min_distance = distance
                closest_pair = (i, j)

    if closest_pair:
        i, j = closest_pair
        if not circuits:
            circuits.append([closest_pair])
            count = count + 1

        else:
            found = False
            for circuit in circuits:
                # Check if i or j appears in any tuple within this circuit
                for pair in circuit:
                    if i in pair or j in pair:
                        circuit.append(closest_pair)
                        found = True
                        count = count + 1
                        break
                if found:
                    break
            if not found:
                circuits.append([closest_pair])
                count = count + 1


print(circuits)
