import crypto from "crypto";

export const initializeUltimatePayment = async (req, res) => {
  try {
    const reference = `ultimate_${crypto.randomUUID()}`;

    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: req.user.email,
          amount: 10000,
          currency: "KES",
          reference,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok || !data.status) {
      return res
        .status(400)
        .json({ message: data.message || "unable to initialize payment" });
    }

    return res.status(200).json({
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference,
    });
  } catch (error) {
    console.error("payment initialization error:", error.message);

    return res.status(500).json({
      message: "unable to initialize payment",
    });
  }
};
