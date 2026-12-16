/**
 * This file has been claimed for ownership from @keycloakify/keycloak-admin-ui version 260700.0.3.
 * To relinquish ownership and restore this file to its original content, run the following command:
 *
 * $ npx keycloakify own --path "admin/realm-settings/themes/ThemeSettings.tsx" --revert
 */

/* eslint-disable */

// @ts-nocheck

import type RealmRepresentation from "@keycloak/keycloak-admin-client/lib/defs/realmRepresentation";
import { SelectControl } from "../../../shared/keycloak-ui-shared";
import { ActionGroup, Button, PageSection } from "../../../shared/@patternfly/react-core";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormAccess } from "../../components/form/FormAccess";
import { DefaultSwitchControl } from "../../components/SwitchControl";
import { useServerInfo } from "../../context/server-info/ServerInfoProvider";
import { convertToFormValues } from "../../util";
import { version as seeznVersion } from "../../../../package.json";

type ThemeSettingsTabProps = {
    realm: RealmRepresentation;
    save: (realm: RealmRepresentation) => void;
};

export const ThemeSettingsTab = ({ realm, save }: ThemeSettingsTabProps) => {
    const { t } = useTranslation();

    const form = useForm<RealmRepresentation>();
    const { handleSubmit, setValue } = form;
    const themeTypes = useServerInfo().themes!;

    const setupForm = () => {
        convertToFormValues(realm, setValue);
    };
    useEffect(setupForm, []);

    const appendEmptyChoice = (items: { key: string; value: string }[]) => [
        { key: "", value: t("choose") },
        ...items
    ];

    const toThemeOption = (theme: { name: string; description?: string }) => ({
        key: theme.name,
        value: theme.name,
        description:
            theme.name === "seezn-id-v1-1-16"
                ? "SeeZn ID v1.1.16"
                : theme.name === "seezn-id-v2-0-0"
                  ? "SeeZn ID v2.0.0"
                  : theme.name === "seezn-id"
                    ? `SeeZn ID v${seeznVersion}`
                    : theme.description
    });

    return (
        <PageSection variant="light">
            <FormAccess
                isHorizontal
                role="manage-realm"
                className="pf-v5-u-mt-lg"
                onSubmit={handleSubmit(save)}
            >
                <p className="sz-admin-theme-version">
                    SeeZn ID 主题版本 v{seeznVersion}
                </p>
                <FormProvider {...form}>
                    <DefaultSwitchControl
                        name="attributes.darkMode"
                        labelIcon={t("darkModeEnabledHelp")}
                        label={t("darkModeEnabled")}
                        defaultValue="true"
                        stringify
                    />
                    <SelectControl
                        id="kc-login-theme"
                        name="loginTheme"
                        label={t("loginTheme")}
                        labelIcon={t("loginThemeHelp")}
                        controller={{ defaultValue: "" }}
                        options={appendEmptyChoice(
                            themeTypes.login.map(toThemeOption)
                        )}
                    />
                    <SelectControl
                        id="kc-account-theme"
                        name="accountTheme"
                        label={t("accountTheme")}
                        labelIcon={t("accountThemeHelp")}
                        placeholderText={t("selectATheme")}
                        controller={{ defaultValue: "" }}
                        options={appendEmptyChoice(
                            themeTypes.account.map(toThemeOption)
                        )}
                    />
                    <SelectControl
                        id="kc-admin-theme"
                        name="adminTheme"
                        label={t("adminTheme")}
                        labelIcon={t("adminThemeHelp")}
                        placeholderText={t("selectATheme")}
                        controller={{ defaultValue: "" }}
                        options={appendEmptyChoice(
                            themeTypes.admin.map(toThemeOption)
                        )}
                    />
                    <SelectControl
                        id="kc-email-theme"
                        name="emailTheme"
                        label={t("emailTheme")}
                        labelIcon={t("emailThemeHelp")}
                        placeholderText={t("selectATheme")}
                        controller={{ defaultValue: "" }}
                        options={appendEmptyChoice(
                            themeTypes.email.map(toThemeOption)
                        )}
                    />
                </FormProvider>
                <ActionGroup>
                    <Button variant="primary" type="submit" data-testid="themes-tab-save">
                        {t("save")}
                    </Button>
                    <Button variant="link" onClick={setupForm}>
                        {t("revert")}
                    </Button>
                </ActionGroup>
            </FormAccess>
        </PageSection>
    );
};
