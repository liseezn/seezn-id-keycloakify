<#macro emailLayout>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>SeeZn ID</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f7;font-family:Inter,'Noto Sans SC',-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#1d1d1f;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7;padding:32px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e5e5ea;border-radius:14px;overflow:hidden;">
                    <tr>
                        <td style="padding:22px 28px;border-bottom:1px solid #e5e5ea;">
                            <span style="font-size:22px;font-weight:700;color:#0066cc;letter-spacing:-0.5px;">SeeZn ID</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px;font-size:15px;line-height:1.75;color:#1d1d1f;">
                            <#nested>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:16px 28px 20px;border-top:1px solid #e5e5ea;color:#6e6e73;font-size:12px;line-height:1.6;">
                            &copy; 2026 SeeZn ID
                            &nbsp;·&nbsp;
                            <a href="https://auth.liseezn.top/" style="color:#0066cc;text-decoration:none;">Home</a>
                            &nbsp;·&nbsp;
                            <a href="https://auth.liseezn.top/privacy.html" style="color:#0066cc;text-decoration:none;">Privacy</a>
                            &nbsp;·&nbsp;
                            <a href="https://auth.liseezn.top/terms.html" style="color:#0066cc;text-decoration:none;">Terms</a>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
</#macro>
