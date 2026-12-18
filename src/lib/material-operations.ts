/** Keep the library record and its private file in sync on recoverable failures. */
export async function publishMaterial(steps: {
  upload: () => Promise<void>;
  save: () => Promise<void>;
  cleanup: () => Promise<void>;
}): Promise<void> {
  await steps.upload();
  try {
    await steps.save();
  } catch (error) {
    try {
      await steps.cleanup();
    } catch {
      throw new Error("The material was not published, but its uploaded file could not be cleaned up. Please contact your administrator.");
    }
    throw error;
  }
}

export async function removeMaterial(steps: {
  removeFile: () => Promise<void>;
  removeRecord: () => Promise<void>;
}): Promise<void> {
  // Keep the record available for retry if file removal fails.
  await steps.removeFile();
  await steps.removeRecord();
}