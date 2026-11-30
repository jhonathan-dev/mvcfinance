import { auth, clerkClient } from "@clerk/nextjs/server";
import Navbar from "../_components/navbar";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader } from "../_components/ui/card";
import { CheckIcon, XIcon } from "lucide-react";
import AcquirePlanButton from "./_components/acquire-plan-button";
import { Badge } from "../_components/ui/badge";
import { getCurrentMonthTransactions } from "../_data/get-current-month-transaction";
import { LIMITE_CURSOS_FREE } from "../_data/get-acesso-cursos";

type Beneficio = { texto: string; incluso: boolean };

const SubscriptionPage = async () => {
  const { userId } = await auth();
  if (!userId) {
    redirect("/login");
  }
  const user = await clerkClient().users.getUser(userId);
  const currentMonthTransactions = await getCurrentMonthTransactions();
  const hasPremiumPlan = user.publicMetadata.subscriptionPlan == "premium";

  // Tópicos de cada plano. Conferem com as regras reais do sistema:
  // limite de 10 operações/mês, relatório de IA (só premium) e cursos (o plano
  // gratuito acessa só os primeiros da trilha — LIMITE_CURSOS_FREE).
  const beneficiosBasico: Beneficio[] = [
    {
      texto: `Apenas 10 transações por mês (${currentMonthTransactions}/10)`,
      incluso: true,
    },
    { texto: "Relatório financeiro em PDF", incluso: true },
    {
      texto: `Acesso aos ${LIMITE_CURSOS_FREE} primeiros cursos de educação financeira`,
      incluso: true,
    },
    { texto: "Relatórios de IA", incluso: false },
    { texto: "Todos os cursos da trilha de aprendizagem", incluso: false },
  ];
  const beneficiosPremium: Beneficio[] = [
    { texto: "Transações ilimitadas", incluso: true },
    { texto: "Relatório financeiro em PDF", incluso: true },
    {
      texto: "Acesso a todos os cursos da trilha de aprendizagem",
      incluso: true,
    },
    { texto: "Relatórios de IA", incluso: true },
  ];

  const renderBeneficios = (beneficios: Beneficio[]) =>
    beneficios.map((beneficio) => (
      <div key={beneficio.texto} className="flex items-center gap-2">
        {beneficio.incluso ? (
          <CheckIcon className="shrink-0 text-primary" />
        ) : (
          <XIcon className="shrink-0" />
        )}
        <p>{beneficio.texto}</p>
      </div>
    ));

  return (
    <>
      <Navbar />
      <div className="space-y-6 p-6">
        <h1 className="text-2xl font-bold">Assinatura</h1>

        <div className="flex gap-6">
          <Card className="w-[450px]">
            <CardHeader className="border-b border-solid py-8">
              <h2 className="text-center text-2xl font-semibold">
                Plano Básico
              </h2>
              <div className="flex items-center justify-center gap-3">
                <span className="text-4xl">R$</span>
                <span className="text-6xl font-semibold">0</span>
                <div className="text-2xl text-muted-foreground">/mês</div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 py-8">
              {renderBeneficios(beneficiosBasico)}
            </CardContent>
          </Card>

          <Card className="w-[450px]">
            <CardHeader className="relative border-b border-solid py-8">
              {hasPremiumPlan && (
                <Badge className="absolute left-4 top-12 bg-green-500 text-white">
                  Ativo
                </Badge>
              )}
              <h2 className="text-center text-2xl font-semibold">
                Plano Premium
              </h2>
              <div className="flex items-center justify-center gap-3">
                <span className="text-4xl">R$</span>
                <span className="text-6xl font-semibold">09</span>
                <div className="text-2xl text-muted-foreground">/mês</div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 py-8">
              {renderBeneficios(beneficiosPremium)}
              <AcquirePlanButton />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default SubscriptionPage;
