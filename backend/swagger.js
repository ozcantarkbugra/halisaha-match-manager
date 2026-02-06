/**
 * OpenAPI 3.0 spec for Halısaha API.
 * Swagger UI: http://localhost:5002/api-docs
 */
const PORT = process.env.PORT || 5002;

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'Halısaha API',
    description: 'Futbol maçları katılım takip ve yönetim API',
    version: '1.0.0',
  },
  servers: [
    { url: `http://localhost:${PORT}`, description: 'Yerel sunucu' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Giriş/Register sonrası dönen token. Header: Authorization: Bearer <token>',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          username: { type: 'string', example: 'admin' },
          name: { type: 'string' },
          surname: { type: 'string' },
          email: { type: 'string' },
          role: { type: 'string', enum: ['admin', 'user'] },
        },
      },
      Match: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          date: { type: 'string', format: 'date-time' },
          time: { type: 'string', example: '19:00' },
          location: { type: 'string' },
          locationCoords: { type: 'object', properties: { lat: { type: 'number' }, lng: { type: 'number' } } },
          teamNames: { type: 'array', items: { type: 'string' } },
          format: { type: 'string', enum: ['5v5', '7v7', '11v11'] },
          status: { type: 'string', enum: ['scheduled', 'in_progress', 'completed', 'cancelled'] },
          result: { type: 'object', properties: { team1Score: { type: 'number' }, team2Score: { type: 'number' }, scorers: { type: 'array' } } },
          createdBy: { type: 'string' },
        },
      },
      Attendance: {
        type: 'object',
        properties: {
          matchId: { type: 'string' },
          name: { type: 'string' },
          surname: { type: 'string' },
          status: { type: 'string', enum: ['coming', 'not_coming'] },
          position: { type: 'string', enum: ['GK', 'DEF', 'MID', 'FWD'], nullable: true },
          team: { type: 'integer', enum: [1, 2], nullable: true },
          positionOnField: { type: 'object', nullable: true },
        },
      },
      Error: {
        type: 'object',
        properties: {
          message: { type: 'string' },
        },
      },
    },
  },
  tags: [
    { name: 'Health', description: 'Sunucu sağlık kontrolü' },
    { name: 'Auth', description: 'Giriş, kayıt, mevcut kullanıcı' },
    { name: 'Matches', description: 'Maç CRUD ve sonuç/durum' },
    { name: 'Attendance', description: 'Katılım bildirimi' },
    { name: 'Messages', description: 'Maç sohbeti' },
    { name: 'Photos', description: 'Maç fotoğrafları' },
    { name: 'Payments', description: 'Ödeme kayıtları' },
    { name: 'Notifications', description: 'Bildirim planlama' },
    { name: 'Players', description: 'Oyuncu listesi ve istatistik' },
    { name: 'Teams', description: 'Takım listesi ve oyuncu atama' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Sunucu sağlık kontrolü',
        responses: {
          200: {
            description: 'Sunucu çalışıyor',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { status: { type: 'string', example: 'OK' }, message: { type: 'string' } },
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Giriş',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'password'],
                properties: { username: { type: 'string' }, password: { type: 'string' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Başarılı', content: { 'application/json': { schema: { type: 'object', properties: { token: { type: 'string' }, user: { $ref: '#/components/schemas/User' } } } } } },
          400: { description: 'Eksik alan', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          401: { description: 'Geçersiz kimlik bilgisi', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Kullanıcı kaydı (rol: user)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'password'],
                properties: {
                  username: { type: 'string' },
                  password: { type: 'string' },
                  name: { type: 'string' },
                  surname: { type: 'string' },
                  email: { type: 'string' },
                  phone: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Kayıt başarılı', content: { 'application/json': { schema: { type: 'object', properties: { token: { type: 'string' }, user: { $ref: '#/components/schemas/User' } } } } } },
          400: { description: 'Kullanıcı zaten var veya eksik alan', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/auth/register-admin': {
      post: {
        tags: ['Auth'],
        summary: 'Admin kaydı (ilk kurulum)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'password'],
                properties: { username: { type: 'string' }, password: { type: 'string' } },
              },
            },
          },
        },
        responses: {
          201: { description: 'Admin oluşturuldu', content: { 'application/json': { schema: { type: 'object', properties: { token: { type: 'string' }, user: { $ref: '#/components/schemas/User' } } } } } },
          400: { description: 'Kullanıcı zaten var', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Mevcut kullanıcı (token gerekli)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Kullanıcı bilgisi', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
          401: { description: 'Token yok veya geçersiz', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/matches': {
      get: {
        tags: ['Matches'],
        summary: 'Tüm maçları listele',
        responses: {
          200: { description: 'Maç listesi', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Match' } } } } },
        },
      },
      post: {
        tags: ['Matches'],
        summary: 'Maç oluştur',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['date', 'time', 'location', 'locationCoords', 'format'],
                properties: {
                  date: { type: 'string', format: 'date' },
                  time: { type: 'string', example: '19:00' },
                  location: { type: 'string' },
                  locationCoords: { type: 'object', required: ['lat', 'lng'], properties: { lat: { type: 'number' }, lng: { type: 'number' } } },
                  teamNames: { type: 'array', items: { type: 'string' }, default: ['Takım 1', 'Takım 2'] },
                  format: { type: 'string', enum: ['5v5', '7v7', '11v11'] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Maç oluşturuldu', content: { 'application/json': { schema: { $ref: '#/components/schemas/Match' } } } },
          400: { description: 'Eksik veya geçersiz alan', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/matches/{matchId}': {
      get: {
        tags: ['Matches'],
        summary: 'Maç detayı',
        parameters: [{ name: 'matchId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Maç', content: { 'application/json': { schema: { $ref: '#/components/schemas/Match' } } } },
          404: { description: 'Maç bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/matches/{matchId}/result': {
      put: {
        tags: ['Matches'],
        summary: 'Maç sonucu güncelle (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'matchId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  team1Score: { type: 'number' },
                  team2Score: { type: 'number' },
                  scorers: {
                    type: 'array',
                    items: { type: 'object', properties: { playerName: { type: 'string' }, playerSurname: { type: 'string' }, team: { type: 'number' }, minute: { type: 'number' } } },
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Güncellendi', content: { 'application/json': { schema: { $ref: '#/components/schemas/Match' } } } },
          401: { description: 'Admin değil', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          404: { description: 'Maç bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/matches/{matchId}/status': {
      put: {
        tags: ['Matches'],
        summary: 'Maç durumu güncelle (Admin)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'matchId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: { status: { type: 'string', enum: ['scheduled', 'in_progress', 'completed', 'cancelled'] } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Güncellendi', content: { 'application/json': { schema: { $ref: '#/components/schemas/Match' } } } },
          400: { description: 'Geçersiz status', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          401: { description: 'Admin değil', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/attendance': {
      post: {
        tags: ['Attendance'],
        summary: 'Katılım oluştur veya güncelle',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['matchId', 'name', 'surname', 'status'],
                properties: {
                  matchId: { type: 'string' },
                  name: { type: 'string' },
                  surname: { type: 'string' },
                  status: { type: 'string', enum: ['coming', 'not_coming'] },
                  position: { type: 'string', enum: ['GK', 'DEF', 'MID', 'FWD'] },
                  team: { type: 'integer', enum: [1, 2] },
                  positionOnField: { type: 'object', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Katılım kaydı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Attendance' } } } },
          400: { description: 'Eksik alan (coming ise position ve team zorunlu)', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          404: { description: 'Maç bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/attendance/{matchId}': {
      get: {
        tags: ['Attendance'],
        summary: 'Maça göre katılımlar',
        parameters: [{ name: 'matchId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Katılım listesi', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Attendance' } } } } },
        },
      },
    },
    '/api/messages': {
      post: {
        tags: ['Messages'],
        summary: 'Mesaj gönder',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['matchId', 'sender', 'message'],
                properties: {
                  matchId: { type: 'string' },
                  sender: { type: 'object', required: ['name', 'surname'], properties: { name: { type: 'string' }, surname: { type: 'string' } } },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Mesaj oluşturuldu' },
          400: { description: 'Eksik alan', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          404: { description: 'Maç bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/messages/match/{matchId}': {
      get: {
        tags: ['Messages'],
        summary: 'Maça ait mesajlar (son 100)',
        parameters: [{ name: 'matchId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Mesaj listesi' },
        },
      },
    },
    '/api/photos': {
      post: {
        tags: ['Photos'],
        summary: 'Fotoğraf ekle (URL)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['matchId', 'url'],
                properties: {
                  matchId: { type: 'string' },
                  url: { type: 'string' },
                  uploadedBy: { type: 'object' },
                  caption: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Fotoğraf eklendi' },
          400: { description: 'Eksik alan', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          404: { description: 'Maç bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/photos/match/{matchId}': {
      get: {
        tags: ['Photos'],
        summary: 'Maça ait fotoğraflar',
        parameters: [{ name: 'matchId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Fotoğraf listesi' },
        },
      },
    },
    '/api/payments': {
      post: {
        tags: ['Payments'],
        summary: 'Ödeme kaydı oluştur',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['matchId', 'amount', 'payer'],
                properties: {
                  matchId: { type: 'string' },
                  amount: { type: 'number' },
                  payer: { type: 'object', required: ['name', 'surname'], properties: { name: { type: 'string' }, surname: { type: 'string' } } },
                  paymentMethod: { type: 'string', example: 'cash' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Ödeme oluşturuldu' },
          400: { description: 'Eksik alan', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          404: { description: 'Maç bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/payments/match/{matchId}': {
      get: {
        tags: ['Payments'],
        summary: 'Maça ait ödemeler ve toplam ödenen',
        parameters: [{ name: 'matchId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'payments ve totalPaid',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { payments: { type: 'array' }, totalPaid: { type: 'number' } },
                },
              },
            },
          },
        },
      },
    },
    '/api/payments/{id}/status': {
      put: {
        tags: ['Payments'],
        summary: 'Ödeme durumu güncelle',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: { status: { type: 'string', example: 'paid' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Güncellendi' },
          404: { description: 'Ödeme bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/notifications/schedule': {
      post: {
        tags: ['Notifications'],
        summary: 'Maç için hatırlatma bildirimi planla',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['matchId'],
                properties: {
                  matchId: { type: 'string' },
                  reminderHours: { type: 'array', items: { type: 'number' }, example: [24, 1], description: 'Maçtan kaç saat önce' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Bildirimler planlandı' },
          404: { description: 'Maç bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/notifications/match/{matchId}': {
      get: {
        tags: ['Notifications'],
        summary: 'Maça ait bildirimler',
        parameters: [{ name: 'matchId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Bildirim listesi' },
        },
      },
    },
    '/api/players': {
      get: {
        tags: ['Players'],
        summary: 'Tüm oyuncular',
        responses: {
          200: { description: 'Oyuncu listesi' },
        },
      },
      post: {
        tags: ['Players'],
        summary: 'Oyuncu oluştur veya güncelle (name+surname upsert)',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'surname'],
                properties: {
                  name: { type: 'string' },
                  surname: { type: 'string' },
                  email: { type: 'string' },
                  phone: { type: 'string' },
                  preferredPosition: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Oyuncu' },
          400: { description: 'Eksik alan', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/players/{id}': {
      get: {
        tags: ['Players'],
        summary: 'Oyuncu detayı',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Oyuncu' },
          404: { description: 'Oyuncu bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/players/{id}/stats': {
      put: {
        tags: ['Players'],
        summary: 'Oyuncu istatistik güncelle',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  goals: { type: 'number' },
                  assists: { type: 'number' },
                  win: { type: 'boolean' },
                  loss: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Güncellendi' },
          404: { description: 'Oyuncu bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/teams': {
      get: {
        tags: ['Teams'],
        summary: 'Tüm takımlar',
        responses: {
          200: { description: 'Takım listesi' },
        },
      },
      post: {
        tags: ['Teams'],
        summary: 'Takım oluştur',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string' },
                  color: { type: 'string', example: '#1e40af' },
                  playerIds: { type: 'array', items: { type: 'string' } },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Takım oluşturuldu' },
          400: { description: 'Eksik alan veya isim zaten var', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/teams/{id}': {
      get: {
        tags: ['Teams'],
        summary: 'Takım detayı',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Takım' },
          404: { description: 'Takım bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/api/teams/{id}/players': {
      put: {
        tags: ['Teams'],
        summary: 'Takıma oyuncu ekle/çıkar',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['playerId', 'action'],
                properties: {
                  playerId: { type: 'string' },
                  action: { type: 'string', enum: ['add', 'remove'] },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Güncellenmiş takım' },
          404: { description: 'Takım bulunamadı', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
  },
};
