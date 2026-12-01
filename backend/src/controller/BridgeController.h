#pragma once

#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QObject>
#include <QString>
#include <QVariantList>
#include <QVariantMap>

class RecordRepository;
class StageRepository;
class UserRepository;

class BridgeController : public QObject {
    Q_OBJECT

public:
    explicit BridgeController(StageRepository *stageRepository = nullptr, RecordRepository *recordRepository = nullptr,
                              UserRepository *userRepository = nullptr, QObject *parent = nullptr);
    ~BridgeController() override = default;

public slots:
    /**
     * @brief Start a game stage.
     * @param requestJson JSON string, e.g. { "stageId": 1 }
     * @return JSON string response containing stage parameters and word items list.
     */
    Q_INVOKABLE QString startStage(const QString &requestJson);

    Q_INVOKABLE QString getProfiles(const QString &requestJson);
    Q_INVOKABLE QString createProfile(const QString &requestJson);
    Q_INVOKABLE QString deleteProfile(const QString &requestJson);
    Q_INVOKABLE QString updateAudio(const QString &requestJson);
    Q_INVOKABLE QString getLeaderboard(const QString &requestJson);

    Q_INVOKABLE QString completeStage(const QString &requestJson);
    Q_INVOKABLE QString exitGame(const QString &requestJson);

signals:
    void exitRequested();

private:
    StageRepository *m_stageRepository = nullptr;
    RecordRepository *m_recordRepository = nullptr;
    UserRepository *m_userRepository = nullptr;

    QJsonObject parseJson(const QString &jsonStr) const;
    QString buildResponse(const QVariantMap &obj) const;
    QString buildErrorResponse(const QString &errorMessage) const;
};
