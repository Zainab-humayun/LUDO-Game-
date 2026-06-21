// // server/utils/diceRoller.ts

// // This function rolls one normal six-sided dice.
// //
// // It returns a number from 1 to 6.
// //
// // Very important:
// // The dice roll must happen on the SERVER, not the frontend.
// //
// // Why?
// // If the frontend sends the dice value, a user could cheat by manually sending 6.
// // So the frontend should only say:
// // "I want to roll."
// //
// // Then the server decides the actual dice value.
export function rollDice(): number {
//  Math.random() gives a random decimal number:
//  for ex:
//    Minimum: 0
//   Maximum: less than 1

  const randomDecimal = Math.random();

//   // Minimum: 0
//   // Maximum: less than 6
//   //
//   // Example:
//   // 0.12 * 6 = 0.72
//   // 0.58 * 6 = 3.48
//   // 0.99 * 6 = 5.94
  const scaledNumber = randomDecimal * 6;


//   remove decimal part
//   // Math.floor(0.72) = 0
//   // Math.floor(3.48) = 3
//   // Math.floor(5.94) = 5
//   //
//   // So now the possible values are:
//   // 0, 1, 2, 3, 4, 5
  const zeroBasedRoll = Math.floor(scaledNumber);

//   Add 1 so the range becomes:
//   1, 2, 3, 4, 5, 6

  const diceValue = zeroBasedRoll + 1;

//   // Return the final dice value.
  return diceValue;
}