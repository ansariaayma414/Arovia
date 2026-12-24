import { signupServices } from "./signup.services.js";
import { signupValidation } from "./signup.validation.js";

export async function signupController(req, res) {
  try {
    const { full_name, email, phone, password } = req.body;

    const result = await signupServices({
      full_name,
      email,
      phone,
      password,
    });

    return res.status(201).json({
      message: "User SignedIn successfully",
      result,
    });
  } catch (error) {
    console.error("Signup controller error");
    return res.status(500).json({
      message: "Oops! Something went wrong, Please try again later",
    });
  }
}
