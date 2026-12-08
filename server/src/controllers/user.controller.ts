
import type { Request, Response } from "express";
import { clerkClient, getAuth } from "@clerk/express";

import { upsertUser } from "../services/user.service.js";

export async function syncCurrentUser(req: Request, res: Response) {
  try {
    const { userId, isAuthenticated } = getAuth(req);

    if (!isAuthenticated || !userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const clerkUser = await clerkClient.users.getUser(userId);

    const primaryEmail = clerkUser.emailAddresses.find(
      (email) => email.id === clerkUser.primaryEmailAddressId,
    );

    if (!primaryEmail) {
      res.status(400).json({
        success: false,
        message: "User does not have a primary email address",
      });
      return;
    }

    const user = await upsertUser({
      clerkUserId: clerkUser.id,
      email: primaryEmail.emailAddress,
      firstName: clerkUser.firstName,
      lastName: clerkUser.lastName,
      imageUrl: clerkUser.imageUrl,
    });

    res.status(200).json({
      success: true,
      message: "User profile synchronized successfully",
      user,
    });
  } catch (error) {
    console.error("User synchronization failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to synchronize user profile",
    });
  }
}
