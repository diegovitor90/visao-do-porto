package br.com.visaodoporto.backend;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import br.com.visaodoporto.backend.repository.CapacitacaoRepository;
import br.com.visaodoporto.backend.repository.TrabalhadorRepository;
import static org.hamcrest.Matchers.hasKey;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Campos opcionais cargo e setor, no formato do front Next.js (people.service.ts). */
@SpringBootTest
class TrabalhadorCargoSetorApiTest {
    @Autowired WebApplicationContext context;
    @Autowired CapacitacaoRepository capacitacoes;
    @Autowired TrabalhadorRepository trabalhadores;
    private MockMvc mvc;

    @BeforeEach void preparar() {
        capacitacoes.deleteAll();
        trabalhadores.deleteAll();
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    private org.springframework.test.web.servlet.ResultActions cadastrar(String corpo) throws Exception {
        return mvc.perform(post("/api/trabalhadores").contentType(MediaType.APPLICATION_JSON).content(corpo));
    }

    @Test void guardaEDevolveCargoNoFormatoDoFrontNext() throws Exception {
        // Corpo idêntico ao que o front do Jason envia: cargo preenchido, setor null.
        cadastrar("""
            {"nome":"Pessoa fictícia","matricula":"CRG-001","empresa":"Empresa fictícia",
             "cargo":"Operador de guindaste","setor":null}
            """)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cargo").value("Operador de guindaste"))
                .andExpect(jsonPath("$", hasKey("setor")))
                .andExpect(jsonPath("$.setor").value(nullValue()));
        mvc.perform(get("/api/trabalhadores"))
                .andExpect(jsonPath("$[0].cargo").value("Operador de guindaste"));
    }

    @Test void guardaSetor() throws Exception {
        cadastrar("""
            {"nome":"Pessoa fictícia","matricula":"CRG-002","empresa":"Empresa fictícia",
             "cargo":"Conferente","setor":"BERCO-102"}
            """)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.setor").value("BERCO-102"));
    }

    @Test void clienteSemOsCamposContinuaFuncionando() throws Exception {
        // Corpo do front Ant Design e dos clientes antigos: sem cargo e sem setor.
        cadastrar("""
            {"nome":"Pessoa fictícia","matricula":"CRG-003","empresa":"Empresa fictícia"}
            """)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$", hasKey("cargo")))
                .andExpect(jsonPath("$.cargo").value(nullValue()))
                .andExpect(jsonPath("$.setor").value(nullValue()))
                .andExpect(jsonPath("$.ativo").value(true));
    }

    @Test void emBrancoViraNuloEEspacosSaoRemovidos() throws Exception {
        cadastrar("""
            {"nome":"Pessoa fictícia","matricula":"CRG-004","empresa":"Empresa fictícia",
             "cargo":"   ","setor":"  PATIO-A  "}
            """)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cargo").value(nullValue()))
                .andExpect(jsonPath("$.setor").value("PATIO-A"));
    }

    @Test void cargoMaiorQue100CaracteresDevolve400ENaoSalva() throws Exception {
        String longo = "x".repeat(101);
        cadastrar("""
            {"nome":"Pessoa fictícia","matricula":"CRG-005","empresa":"Empresa fictícia","cargo":"%s"}
            """.formatted(longo))
                .andExpect(status().isBadRequest());
        assertEquals(0, trabalhadores.count());
    }
}
