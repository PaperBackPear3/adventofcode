<?php


const START = 50;
const MAX = 100;


$input = file('input.txt', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);

$value = START;
$pw = 0;

foreach ($input as $line) {
    $direction = $line[0];
    $steps = (int)substr($line, 1);

    // Count how many times the dial points at 0 during this rotation
    // We count every time we REACH 0, but not if we START at 0

    if ($direction === 'R') {
        // Rotating right (clockwise, increasing): 50 -> 51 -> ... -> 99 -> 0 -> 1 -> ...
        // We hit 0 at positions: 100, 200, 300, etc.
        // Count how many multiples of 100 are in range (value, value+steps]
        $count = intdiv($value + $steps, 100) - intdiv($value, 100);
        $pw += $count;
        $value = ($value + $steps) % 100;
    } else {
        // Rotating left (counter-clockwise, decreasing): 50 -> 49 -> ... -> 1 -> 0 -> 99 -> ...
        // We need to count how many times we reach 0 going backwards
        // From position $value, going back $steps
        // We hit 0 when value - i = 0 (mod 100), i.e., when i = value, value+100, value+200, etc.
        // But only for i <= steps

        // How many times does value - i land on 0 (mod 100) for i in [1, steps]?
        // This happens when i = value, value+100, value+200, etc.
        // Count how many of these are <= steps

        if ($value == 0) {
            // Starting at 0, we need to count 100, 200, 300, etc.
            $count = intdiv($steps, 100);
        } else {
            // First time we hit 0 is at i = value
            // Then at i = value + 100, value + 200, etc.
            if ($steps >= $value) {
                // We hit 0 at least once
                $remainingSteps = $steps - $value;
                $count = 1 + intdiv($remainingSteps, 100);
            } else {
                $count = 0;
            }
        }

        $pw += $count;
        $value = (($value - $steps) % 100 + 100) % 100;
    }
}
echo "Password: " . $pw . "\n";
