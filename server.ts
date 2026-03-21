import express from "express";
import { createServer as createViteServer } from "vite";
import { MercadoPagoConfig, Payment } from 'mercadopago';
import path from 'path';
import crypto from 'crypto';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes FIRST
  app.post("/api/create_payment", async (req, res) => {
    try {
      const { title, price, payer } = req.body;

      // Initialize Mercado Pago client
      // REPLACE WITH YOUR ACCESS TOKEN
      const client = new MercadoPagoConfig({ 
        accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || 'YOUR_ACCESS_TOKEN' 
      });

      const payment = new Payment(client);

      const response = await payment.create({
        body: {
          transaction_amount: Number(price),
          description: title,
          payment_method_id: 'pix',
          external_reference: payer.userId, // Salva o ID do usuário no Mercado Pago
          payer: {
            email: payer.email,
            first_name: payer.firstName,
            last_name: payer.lastName,
            identification: {
              type: "CPF",
              number: payer.cpf.replace(/\D/g, '') // Remove non-digits
            }
          }
        },
        requestOptions: {
          idempotencyKey: crypto.randomUUID()
        }
      });

      const transactionData = response.point_of_interaction?.transaction_data;

      res.json({
        id: response.id,
        qr_code: transactionData?.qr_code,
        qr_code_base64: transactionData?.qr_code_base64,
      });
    } catch (error: any) {
      console.error("MercadoPago Error:", error);
      
      // Extract detailed error message from Mercado Pago response
      let errorMessage = "Failed to create payment";
      if (error.cause && Array.isArray(error.cause) && error.cause.length > 0) {
        errorMessage = error.cause[0].description;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      res.status(400).json({ error: errorMessage });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
