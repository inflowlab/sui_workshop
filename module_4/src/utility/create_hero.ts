import { Transaction } from "@mysten/sui/transactions";

export const createHero = (packageId: string, name: string, imageUrl: string, power: string) => {
  const tx = new Transaction();
  console.log("Creating hero with name:", name, "imageUrl:", imageUrl, "power:", power);
  // Sanitize inputs
  const sanitizedName = name.trim();
  const sanitizedImageUrl = imageUrl.trim();
  const powerNum = Number(power);
  
  // Additional runtime validation as safety check
  if (!sanitizedName || !sanitizedImageUrl || isNaN(powerNum) || powerNum <= 0) {
    console.error("Invalid hero parameters");
    throw new Error("Invalid hero parameters");
  }
  console.log("Creating hero with name... Just before the move call");
  tx.moveCall({
    target: `${packageId}::hero::create_hero`,
    typeArguments: [],
    arguments: [
      tx.pure.string(sanitizedName), 
      tx.pure.string(sanitizedImageUrl), 
      tx.pure.u64(powerNum)
    ],
  });
  console.log("Creating hero with name... Just after the move call");
  return tx;
};
