/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Copy, CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [pixData, setPixData] = useState<{ qrCodeBase64: string; qrCodeText: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isUserIdFromUrl, setIsUserIdFromUrl] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    cpf: '',
    userId: ''
  });

  useEffect(() => {
    // Captura o userId da URL se existir (ex: ?userId=12345)
    const params = new URLSearchParams(window.location.search);
    const urlUserId = params.get('userId');
    if (urlUserId) {
      setFormData(prev => ({ ...prev, userId: urlUserId }));
      setIsUserIdFromUrl(true);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    
    try {
      const response = await fetch('/api/create_payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: 'Doação - Carta Online',
          price: 1.00,
          payer: formData
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao gerar Pix');
      }

      if (data.qr_code && data.qr_code_base64) {
        setPixData({
          qrCodeBase64: data.qr_code_base64,
          qrCodeText: data.qr_code,
        });
      } else {
        throw new Error('QR Code não retornado pela API');
      }
    } catch (error: any) {
      console.error('Erro ao criar pagamento Pix:', error);
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (pixData) {
      navigator.clipboard.writeText(pixData.qrCodeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Doe e Receba MultiversoCCG</h1>
        
        <div className="mb-6 p-6 border border-gray-200 rounded-xl bg-gray-50">
          <h2 className="text-xl font-semibold text-gray-700">Doação - Carta Online</h2>
          <p className="text-gray-500 mt-2">Apoie o projeto e receba sua carta exclusiva via Pix.</p>
          <p className="text-3xl font-bold text-emerald-600 mt-4">R$ 1,00</p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-left">
            <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="text-sm font-bold text-red-800">Erro no Pagamento</h3>
              <p className="text-sm text-red-600 mt-1">{errorMsg}</p>
            </div>
          </div>
        )}

        {!pixData ? (
          <form onSubmit={handleBuy} className="space-y-4 text-left">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">ID do Usuário (MultiversoCCG)</label>
                <input 
                  type="text" 
                  name="userId"
                  required
                  readOnly={isUserIdFromUrl}
                  value={formData.userId}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all ${isUserIdFromUrl ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`}
                  placeholder="Seu ID de jogador"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input 
                  type="text" 
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  placeholder="João"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sobrenome</label>
                <input 
                  type="text" 
                  name="lastName"
                  required
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                  placeholder="Silva"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <input 
                type="email" 
                name="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                placeholder="joao@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
              <input 
                type="text" 
                name="cpf"
                required
                value={formData.cpf}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                placeholder="000.000.000-00"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? 'Gerando Pix...' : 'Pagar com Pix'}
            </button>
          </form>
        ) : (
          <div className="mt-4 flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Escaneie o QR Code</h3>
            <div className="bg-white p-2 rounded-xl border-2 border-emerald-100 shadow-sm mb-4">
              <img 
                src={`data:image/jpeg;base64,${pixData.qrCodeBase64}`} 
                alt="QR Code Pix" 
                className="w-48 h-48 object-contain"
              />
            </div>
            
            <p className="text-sm text-gray-500 mb-2">Ou copie o código abaixo:</p>
            
            <div className="w-full flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg p-2">
              <input 
                type="text" 
                readOnly 
                value={pixData.qrCodeText} 
                className="flex-1 bg-transparent text-xs text-gray-600 outline-none truncate"
              />
              <button 
                onClick={handleCopy}
                className="p-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-md transition-colors flex-shrink-0"
                title="Copiar código Pix"
              >
                {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />}
              </button>
            </div>
            {copied && <p className="text-xs text-emerald-600 mt-2 font-medium">Código copiado com sucesso!</p>}
            
            <button 
              onClick={() => setPixData(null)}
              className="mt-6 text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Fazer outro pagamento
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
