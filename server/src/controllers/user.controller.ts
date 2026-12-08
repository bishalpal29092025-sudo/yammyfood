
import type { Request, Response } from "express";
import { clerkClient, getAuth } from "@clerk/express";

import {
  upsertUser,
  getUserByClerkId,
} from "../services/user.service.js";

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

export async function getCurrentUser(req: Request, res: Response) {
  try {
    const { userId, isAuthenticated } = getAuth(req);

    if (!isAuthenticated || !userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const user = await getUserByClerkId(userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User profile not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "User profile retrieved successfully",
      user,
    });
  } catch (error) {
    console.error("Get user profile failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve user profile",
    });
  }
}

export async function updateCurrentUser(req: Request, res: Response) {
  try {
    const { userId, isAuthenticated } = getAuth(req);

    if (!isAuthenticated || !userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const { firstName, lastName } = req.body ?? {};

    if (
      typeof firstName !== "string" ||
      typeof lastName !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "First name and last name must be strings",
      });
      return;
    }

    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();

    if (
      !trimmedFirstName ||
      !trimmedLastName ||
      trimmedFirstName.length > 100 ||
      trimmedLastName.length > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Names must be between 1 and 100 characters",
      });
      return;
    }

    // Update the user's name in Clerk first.
    const clerkUser = await clerkClient.users.updateUser(userId, {
      firstName: trimmedFirstName,
      lastName: trimmedLastName,
    });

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

    // Synchronize the updated Clerk profile with PostgreSQL.
    const user = await upsertUser({
      clerkUserId: clerkUser.id,
      email: primaryEmail.emailAddress,
      firstName: clerkUser.firstName,
      lastName: clerkUser.lastName,
      imageUrl: clerkUser.imageUrl,
    });

    res.status(200).json({
      success: true,
      message: "User profile updated successfully",
      user,
    });
  } catch (error) {
    console.error("Update user profile failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update user profile",
    });
  }
}
