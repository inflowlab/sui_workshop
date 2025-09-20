import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClient } from "@mysten/dapp-kit";
import { Flex, Heading, Text, Card, Button, TextField } from "@radix-ui/themes";
import { useState } from "react";
import { useNetworkVariable } from "../networkConfig";
import { createHero } from "../utility/create_hero";
import { RefreshProps } from "../types/props";

export function CreateHero({ refreshKey, setRefreshKey }: RefreshProps) {
  const account = useCurrentAccount();
  const packageId = useNetworkVariable("packageId");
  const suiClient = useSuiClient();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [power, setPower] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const validateForm = () => {
    const errors: string[] = [];
    
    // Name validation
    if (!name.trim()) {
      errors.push("Hero name is required");
    } else if (name.trim().length < 2) {
      errors.push("Hero name must be at least 2 characters");
    } else if (name.trim().length > 50) {
      errors.push("Hero name must be less than 50 characters");
    }
    
    // URL validation
    if (!imageUrl.trim()) {
      errors.push("Image URL is required");
    } else {
      try {
        const url = new URL(imageUrl.trim());
        if (!['http:', 'https:'].includes(url.protocol)) {
          errors.push("Image URL must use http or https protocol");
        }
      } catch {
        errors.push("Invalid image URL format");
      }
    }
    
    // Power validation
    if (!power.trim()) {
      errors.push("Power level is required");
    } else {
      const powerNum = Number(power);
      if (isNaN(powerNum)) {
        errors.push("Power level must be a valid number");
      } else if (powerNum <= 0) {
        errors.push("Power level must be greater than 0");
      } else if (powerNum > 10000) {
        errors.push("Power level cannot exceed 10,000");
      } else if (!Number.isInteger(powerNum)) {
        errors.push("Power level must be a whole number");
      }
    }
    
    return { isValid: errors.length === 0, errors };
  };

  const handleCreateHero = async () => {
    if (!account || !packageId) return;
    
    const validation = validateForm();
    setValidationErrors(validation.errors);
    console.log("Validation errors:", validation.errors);
    if (!validation.isValid) return;
    
    setIsCreating(true);
    
    const tx = createHero(packageId, name, imageUrl, power);
    signAndExecute(
      { transaction: tx },
      {
        onSuccess: async ({ digest }) => {
          await suiClient.waitForTransaction({
            digest,
            options: {
              showEffects: true,
              showObjectChanges: true,
            },
          });
          
          setName("");
          setImageUrl("");
          setPower("");
          setValidationErrors([]);
          setRefreshKey(refreshKey + 1);
          setIsCreating(false);
        },
        onError: () => {
          setIsCreating(false);
        }
      }
    );
  };

  // Basic form completeness check for button state (avoid running validation on every render)
  const isFormComplete = name.trim() && imageUrl.trim() && power.trim();

  if (!account) {
    return (
      <Card>
        <Text>Please connect your wallet to create heroes</Text>
      </Card>
    );
  }

  return (
    <Card style={{ padding: "20px" }}>
      <Flex direction="column" gap="4">
        <Heading size="6">Create New Hero</Heading>
        
        <Flex direction="column" gap="3">
          <Flex direction="column" gap="2">
            <Text size="3" weight="medium">Hero Name</Text>
            <TextField.Root
              placeholder="Enter hero name (e.g., Fire Dragon)"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (validationErrors.length > 0) setValidationErrors([]);
              }}
            />
          </Flex>

          <Flex direction="column" gap="2">
            <Text size="3" weight="medium">Image URL</Text>
            <TextField.Root
              placeholder="Enter image URL (e.g., https://example.com/hero.jpg)"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                if (validationErrors.length > 0) setValidationErrors([]);
              }}
            />
          </Flex>

          <Flex direction="column" gap="2">
            <Text size="3" weight="medium">Power Level</Text>
            <TextField.Root
              placeholder="Enter power level (e.g., 100)"
              type="number"
              min="1"
              value={power}
              onChange={(e) => {
                setPower(e.target.value);
                if (validationErrors.length > 0) setValidationErrors([]);
              }}
            />
          </Flex>

          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <Card style={{ padding: "12px", background: "var(--red-a2)", border: "1px solid var(--red-a6)" }}>
              <Flex direction="column" gap="1">
                {validationErrors.map((error, index) => (
                  <Text key={index} size="2" color="red" style={{ fontWeight: "500" }}>
                    • {error}
                  </Text>
                ))}
              </Flex>
            </Card>
          )}

          <Button 
            onClick={handleCreateHero}
            disabled={!isFormComplete || isCreating}
            size="3"
            loading={isCreating}
            style={{ marginTop: "8px" }}
          >
            {isCreating ? "Creating Hero..." : "Create Hero"}
          </Button>
        </Flex>

        {/* Preview */}
        {isFormComplete && (
          <Card style={{ padding: "16px", background: "var(--gray-a2)" }}>
            <Flex direction="column" gap="2">
              <Text size="3" weight="medium" color="gray">Preview:</Text>
              <Text size="4">{name} (Power: {power})</Text>
              {imageUrl && (
                <img 
                  src={imageUrl} 
                  alt={name}
                  style={{ 
                    width: "120px", 
                    height: "80px", 
                    objectFit: "cover", 
                    borderRadius: "6px" 
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
            </Flex>
          </Card>
        )}
      </Flex>
    </Card>
  );
}
