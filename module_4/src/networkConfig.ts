import { getFullnodeUrl } from "@mysten/sui/client";
import { createNetworkConfig } from "@mysten/dapp-kit";

const { networkConfig, useNetworkVariable, useNetworkVariables } =
  createNetworkConfig({
    localnet: {
      url: getFullnodeUrl("localnet"),
      variables: {
        packageId: "0xcfac9b9d1ab19a78ad61c78c613bdf4bf00de123b641e8a022698736119c1eb1", // TODO: Get package ID from instructor
      },
    },
    devnet: {
      url: getFullnodeUrl("devnet"),
      variables: {
        packageId: "0x1cb7508fc05501398ade6cdcbef40024472ee3de1c21803b5cae52ea0945896a", // TODO: Get package ID from instructor
      },
    },
    testnet: {
      url: getFullnodeUrl("testnet"),
      variables: {
        packageId: "0xd38a211400c8895cdf5635902fb5d73469e8b1cab363d9c7bc7f00b545fa0966", // TODO: Get package ID from instructor
      },
    },
    mainnet: {
      url: getFullnodeUrl("mainnet"),
      variables: {
        packageId: "0x[INSTRUCTOR_PROVIDED_PACKAGE_ID]", // TODO: Get package ID from instructor
      },
    },
  });

export { useNetworkVariable, useNetworkVariables, networkConfig };
